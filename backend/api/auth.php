<?php
/**
 * TapGo API — POST /api/auth
 *
 * Authenticates a user via OAuth token (Google or Facebook).
 * Creates a new player if first login, or retrieves existing one.
 * Returns a JWT for subsequent authenticated requests.
 *
 * Body: { "provider": "google"|"facebook", "token": "<oauth_token>", "nick": "optional" }
 * Response: { "jwt": "...", "player": { id, nick, created } }
 */

declare(strict_types=1);

require_once __DIR__ . '/../helpers/Database.php';
require_once __DIR__ . '/../helpers/JWT.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../helpers/OAuthValidator.php';

Response::requireMethod('POST');

$body = Response::bodyJson();

// ── Validate input ────────────────────────────────────────────
$provider = $body['provider'] ?? '';
$token    = $body['token']    ?? '';
$nick     = trim($body['nick'] ?? '');

if (!in_array($provider, ['google', 'facebook'], true)) {
    Response::error('Invalid provider. Use "google" or "facebook".', 400);
}

if (empty($token)) {
    Response::error('Token is required.', 400);
}

// ── Validate OAuth token ──────────────────────────────────────
$oauthUser = null;

if ($provider === 'google') {
    $oauthUser = OAuthValidator::validateGoogle($token);
} elseif ($provider === 'facebook') {
    $oauthUser = OAuthValidator::validateFacebook($token);
}

if ($oauthUser === null) {
    Response::error('Invalid or expired OAuth token.', 401);
}

$oauthId   = $oauthUser['id'];
$oauthName = $oauthUser['name'];

// ── Find or create player ─────────────────────────────────────
$db = Database::connect();

$stmt = $db->prepare(
    'SELECT id, nick, created_at FROM players WHERE oauth_provider = :provider AND oauth_id = :oauth_id LIMIT 1'
);
$stmt->execute([':provider' => $provider, ':oauth_id' => $oauthId]);
$player = $stmt->fetch();

if ($player) {
    // Existing player — return their data
    $playerId   = (int) $player['id'];
    $playerNick = $player['nick'];
    $created    = false;
} else {
    // New player — create account
    if (empty($nick)) {
        // Generate nick from OAuth name or fallback
        $nick = substr(preg_replace('/[^a-zA-Z0-9_]/', '', $oauthName), 0, 20);
        if (empty($nick)) {
            $nick = 'Player' . random_int(1000, 9999);
        }
    }

    // Validate nick length
    $nick = substr($nick, 0, 30);

    // Ensure nick uniqueness (append random digits if collision)
    $checkStmt = $db->prepare('SELECT id FROM players WHERE nick = :nick LIMIT 1');
    $checkStmt->execute([':nick' => $nick]);
    if ($checkStmt->fetch()) {
        $nick = substr($nick, 0, 25) . random_int(10000, 99999);
    }

    $insertStmt = $db->prepare(
        'INSERT INTO players (oauth_provider, oauth_id, nick) VALUES (:provider, :oauth_id, :nick)'
    );
    $insertStmt->execute([
        ':provider' => $provider,
        ':oauth_id' => $oauthId,
        ':nick'     => $nick,
    ]);

    $playerId   = (int) $db->lastInsertId();
    $playerNick = $nick;
    $created    = true;
}

// ── Issue JWT ───────────────────────────────────────────────
$jwt = JWT::encode([
    'sub'      => $playerId,
    'nick'     => $playerNick,
    'provider' => $provider,
]);

// ── Response ────────────────────────────────────────────────
Response::json([
    'jwt'    => $jwt,
    'player' => [
        'id'      => $playerId,
        'nick'    => $playerNick,
        'created' => $created,
    ],
], $created ? 201 : 200);
