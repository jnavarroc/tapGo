#!/usr/bin/env php
<?php
/**
 * TapGo — Backend PHP Unit Tests
 *
 * Self-contained test runner — does not require PHPUnit.
 * Tests helpers, JWT, validation, and response logic.
 *
 * Usage: php backend/tests/run_tests.php
 */

$totalTests = 0;
$passed = 0;
$failed = 0;
$errors = [];

function assert_true($condition, string $testName): void {
    global $totalTests, $passed, $failed, $errors;
    $totalTests++;
    if ($condition) {
        $passed++;
        echo "  ✓ $testName\n";
    } else {
        $failed++;
        $errors[] = $testName;
        echo "  ✗ FAIL: $testName\n";
    }
}

function assert_equals($expected, $actual, string $testName): void {
    assert_true($expected === $actual, "$testName (expected: " . json_encode($expected) . ", got: " . json_encode($actual) . ")");
}

function assert_not_null($value, string $testName): void {
    assert_true($value !== null, $testName);
}

function assert_contains(string $haystack, string $needle, string $testName): void {
    assert_true(str_contains($haystack, $needle), "$testName (looking for '$needle')");
}

echo "\n╔══════════════════════════════════════════════╗\n";
echo "║  TapGo Backend — PHP Test Suite              ║\n";
echo "╚══════════════════════════════════════════════╝\n\n";

// ── Load helpers ───────────────────────────────────────
$baseDir = __DIR__ . '/..';

// ====================================================
// TEST: JWT Module
// ====================================================
echo "── JWT ──────────────────────────────────────────\n";

require_once $baseDir . '/helpers/JWT.php';

// Test encode + decode roundtrip
$payload = ['sub' => 42, 'nick' => 'TestPlayer', 'iat' => time()];

$token = JWT::encode($payload);
assert_true(!empty($token), 'JWT::encode returns non-empty token');
assert_true(is_string($token), 'JWT::encode returns string');

// Token has 3 parts
$parts = explode('.', $token);
assert_equals(3, count($parts), 'JWT token has 3 parts (header.payload.signature)');

// Decode
$decoded = JWT::decode($token);
assert_not_null($decoded, 'JWT::decode returns non-null for valid token');
assert_equals(42, $decoded['sub'], 'JWT decoded sub matches');
assert_equals('TestPlayer', $decoded['nick'], 'JWT decoded nick matches');

// Invalid token
$invalid = JWT::decode('invalid.token.here');
assert_true($invalid === null || $invalid === false, 'JWT::decode returns null for invalid token');

// Tampered token acts as wrong-secret scenario
$fakeParts = explode('.', $token);
$fakeSignature = base64_encode('wrong-signature-data');
$fakeToken = $fakeParts[0] . '.' . $fakeParts[1] . '.' . $fakeSignature;
$wrongResult = JWT::decode($fakeToken);
assert_true($wrongResult === null || $wrongResult === false, 'JWT::decode returns null for invalid signature');

// Tampered payload
$tamperedParts = $parts;
$tamperedParts[1] = base64_encode(json_encode(['sub' => 999, 'nick' => 'Hacker']));
$tamperedToken = implode('.', $tamperedParts);
$tamperedResult = JWT::decode($tamperedToken);
assert_true($tamperedResult === null || $tamperedResult === false, 'JWT::decode rejects tampered payload');

// Test with expiration
$expiredPayload = ['sub' => 1, 'exp' => time() - 3600]; // expired 1 hour ago
$expiredToken = JWT::encode($expiredPayload);
$expiredDecoded = JWT::decode($expiredToken);
assert_true($expiredDecoded === null || $expiredDecoded === false, 'JWT::decode rejects expired token');

// Test with future expiration
$validPayload = ['sub' => 1, 'exp' => time() + 3600]; // valid for 1 hour
$validToken = JWT::encode($validPayload);
$validDecoded = JWT::decode($validToken);
assert_not_null($validDecoded, 'JWT::decode accepts token with future expiration');

echo "\n";

// ====================================================
// TEST: Response Helper
// ====================================================
echo "── Response Helper ─────────────────────────────\n";

require_once $baseDir . '/helpers/Response.php';

// Test parseBody
$_SERVER['REQUEST_METHOD'] = 'POST';

// Verify Response class exists and has expected methods
assert_true(class_exists('Response'), 'Response class exists');
assert_true(method_exists('Response', 'json'), 'Response::json method exists');
assert_true(method_exists('Response', 'error'), 'Response::error method exists');
assert_true(method_exists('Response', 'requireMethod'), 'Response::requireMethod exists');
assert_true(method_exists('Response', 'requireAuth'), 'Response::requireAuth exists');
assert_true(method_exists('Response', 'bodyJson'), 'Response::bodyJson exists');

echo "\n";

// ====================================================
// TEST: OAuthValidator
// ====================================================
echo "── OAuthValidator ──────────────────────────────\n";

require_once $baseDir . '/helpers/OAuthValidator.php';

assert_true(class_exists('OAuthValidator'), 'OAuthValidator class exists');
assert_true(method_exists('OAuthValidator', 'validateGoogle'), 'OAuthValidator::validateGoogle exists');
assert_true(method_exists('OAuthValidator', 'validateFacebook'), 'OAuthValidator::validateFacebook exists');

echo "\n";

// ====================================================
// TEST: Database Helper
// ====================================================
echo "── Database Helper ─────────────────────────────\n";

require_once $baseDir . '/helpers/Database.php';

assert_true(class_exists('Database'), 'Database class exists');
assert_true(method_exists('Database', 'connect'), 'Database::connect exists');

echo "\n";

// ====================================================
// TEST: API File Structure
// ====================================================
echo "── API File Structure ──────────────────────────\n";

$requiredFiles = [
    '/api/auth.php',
    '/api/scores.php',
    '/api/leaderboard.php',
    '/api/profile.php',
    '/index.php',
    '/helpers/JWT.php',
    '/helpers/Database.php',
    '/helpers/OAuthValidator.php',
    '/helpers/Response.php',
    '/db/schema.sql',
    '/config/.env.example.php',
    '/.htaccess',
];

foreach ($requiredFiles as $file) {
    assert_true(
        file_exists($baseDir . $file),
        "Required file exists: $file"
    );
}

echo "\n";

// ====================================================
// TEST: Schema SQL validity
// ====================================================
echo "── Database Schema ─────────────────────────────\n";

$schema = file_get_contents($baseDir . '/db/schema.sql');
assert_true(!empty($schema), 'Schema file is not empty');
assert_contains($schema, 'CREATE TABLE', 'Schema contains CREATE TABLE');
assert_contains($schema, 'players', 'Schema contains players table');
assert_contains($schema, 'scores', 'Schema contains scores table');
assert_contains($schema, 'oauth_provider', 'Players table has oauth_provider');
assert_contains($schema, 'oauth_id', 'Players table has oauth_id');
assert_contains($schema, 'nick', 'Players table has nick');
assert_contains($schema, 'player_id', 'Scores table has player_id');
assert_contains($schema, 'score', 'Scores table has score column');
assert_contains($schema, 'played_at', 'Scores table has played_at');
assert_contains($schema, 'FOREIGN KEY', 'Schema has foreign key constraints');

echo "\n";

// ====================================================
// TEST: API endpoint file contents
// ====================================================
echo "── API Endpoint Validation ─────────────────────\n";

// auth.php
$authFile = file_get_contents($baseDir . '/api/auth.php');
assert_contains($authFile, 'POST', 'auth.php handles POST method');
assert_contains($authFile, 'provider', 'auth.php checks provider');
assert_contains($authFile, 'token', 'auth.php handles token');
assert_contains($authFile, 'JWT', 'auth.php uses JWT');
assert_contains($authFile, 'OAuthValidator', 'auth.php uses OAuthValidator');

// scores.php
$scoresFile = file_get_contents($baseDir . '/api/scores.php');
assert_contains($scoresFile, 'POST', 'scores.php handles POST');
assert_contains($scoresFile, 'GET', 'scores.php handles GET');
assert_contains($scoresFile, 'score', 'scores.php handles score data');
assert_contains($scoresFile, 'requireAuth', 'scores.php requires auth');

// leaderboard.php
$lbFile = file_get_contents($baseDir . '/api/leaderboard.php');
assert_contains($lbFile, 'GET', 'leaderboard.php handles GET');
assert_contains($lbFile, 'top', 'leaderboard.php supports top parameter');
assert_contains($lbFile, 'leaderboard', 'leaderboard.php returns leaderboard');

// profile.php
$profileFile = file_get_contents($baseDir . '/api/profile.php');
assert_contains($profileFile, 'GET', 'profile.php handles GET');
assert_contains($profileFile, 'PUT', 'profile.php handles PUT');
assert_contains($profileFile, 'nick', 'profile.php handles nick');
assert_contains($profileFile, 'requireAuth', 'profile.php requires auth');

// index.php (router)
$routerFile = file_get_contents($baseDir . '/index.php');
assert_contains($routerFile, 'CORS', 'Router handles CORS');
assert_contains($routerFile, '/api/', 'Router routes /api/ paths');

echo "\n";

// ====================================================
// TEST: .htaccess security
// ====================================================
echo "── Security (.htaccess) ────────────────────────\n";

$htaccess = file_get_contents($baseDir . '/.htaccess');
assert_contains($htaccess, 'RewriteEngine', '.htaccess has RewriteEngine');

echo "\n";

// ====================================================
// TEST: JWT Security Properties
// ====================================================
echo "── JWT Security Properties ─────────────────────\n";

// Multiple encodes with same payload produce same token (deterministic)
$p = ['sub' => 1, 'iat' => 1000000];
$t1 = JWT::encode($p);
$t2 = JWT::encode($p);
assert_equals($t1, $t2, 'Same payload + secret = same token (deterministic)');

// Different payloads produce different tokens
$p2 = ['sub' => 2, 'iat' => 1000000];
$t4 = JWT::encode($p2);
assert_true($t1 !== $t4, 'Different payloads produce different tokens');

echo "\n";

// ====================================================
// RESULTS
// ====================================================
echo "╔══════════════════════════════════════════════╗\n";
echo "║  RESULTADOS                                  ║\n";
echo "╠══════════════════════════════════════════════╣\n";
printf("║  Total:  %3d tests                           ║\n", $totalTests);
printf("║  Passed: %3d ✓                               ║\n", $passed);
printf("║  Failed: %3d ✗                               ║\n", $failed);
echo "╚══════════════════════════════════════════════╝\n";

if ($failed > 0) {
    echo "\nFailed tests:\n";
    foreach ($errors as $err) {
        echo "  ✗ $err\n";
    }
    exit(1);
}

echo "\n✓ All backend tests passed!\n";
exit(0);
