<?php
/**
 * TapGo API — Front Controller / Router
 *
 * All requests are routed through this file via .htaccess.
 * Maps URI paths to the corresponding API endpoint files.
 */

declare(strict_types=1);

// ── Error handling ──────────────────────────────────────────
$cfg = @include __DIR__ . '/config/.env.php';
$debug = is_array($cfg) && ($cfg['APP_DEBUG'] ?? false);

if (!$debug) {
    ini_set('display_errors', '0');
    error_reporting(0);
} else {
    ini_set('display_errors', '1');
    error_reporting(E_ALL);
}

// ── CORS headers ────────────────────────────────────────────
$origin = is_array($cfg) ? ($cfg['CORS_ORIGIN'] ?? '*') : '*';
header("Access-Control-Allow-Origin: $origin");
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Max-Age: 86400');

// Handle CORS preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ── Parse URI ───────────────────────────────────────────────
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$uri = rtrim($uri, '/');

// Strip base path if behind a subdirectory (e.g., /tapgo/api/...)
// Adjust this if deploying under a subdirectory
$basePath = '';  // Change to '/tapgo' if needed
if ($basePath && str_starts_with($uri, $basePath)) {
    $uri = substr($uri, strlen($basePath));
}

// ── Route map ───────────────────────────────────────────────
$routes = [
    '/api/auth'        => __DIR__ . '/api/auth.php',
    '/api/scores'      => __DIR__ . '/api/scores.php',
    '/api/leaderboard' => __DIR__ . '/api/leaderboard.php',
    '/api/profile'     => __DIR__ . '/api/profile.php',
    '/api/health'      => null, // Handled inline below
];

// ── Health check (no file needed) ───────────────────────────
if ($uri === '/api/health') {
    header('Content-Type: application/json');
    $dbOk = false;
    try {
        require_once __DIR__ . '/helpers/Database.php';
        Database::connect();
        $dbOk = true;
    } catch (Exception $e) {
        // DB not available
    }

    echo json_encode([
        'status'    => 'ok',
        'timestamp' => date('c'),
        'database'  => $dbOk ? 'connected' : 'error',
        'php'       => PHP_VERSION,
    ]);
    exit;
}

// ── Dispatch ────────────────────────────────────────────────
if (isset($routes[$uri]) && $routes[$uri] !== null) {
    require $routes[$uri];
    exit;
}

// ── 404 ─────────────────────────────────────────────────────
http_response_code(404);
header('Content-Type: application/json');
echo json_encode([
    'error'   => 'Not Found',
    'message' => "Endpoint '$uri' does not exist.",
    'available_endpoints' => [
        'POST /api/auth',
        'GET|POST /api/scores',
        'GET /api/leaderboard',
        'GET|PUT /api/profile',
        'GET /api/health',
    ],
]);
