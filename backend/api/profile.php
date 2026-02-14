<?php
/**
 * TapGo API — /api/profile
 *
 * GET  /api/profile — Get current player's profile & stats (requires auth)
 *   Response: { "id", "nick", "best_score", "games_played", "avg_score", "rank", "created_at" }
 *
 * PUT  /api/profile — Update nick (requires auth)
 *   Body: { "nick": "NewNick" }
 *   Response: { "id", "nick", "updated": true }
 */

declare(strict_types=1);

require_once __DIR__ . '/../helpers/Database.php';
require_once __DIR__ . '/../helpers/JWT.php';
require_once __DIR__ . '/../helpers/Response.php';

Response::requireMethod('GET', 'PUT');

$player   = Response::requireAuth();
$playerId = (int) $player['sub'];
$db       = Database::connect();

// ── PUT: Update nick ──────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $body = Response::bodyJson();
    $nick = trim($body['nick'] ?? '');

    // Validate nick
    if (empty($nick) || mb_strlen($nick) < 2) {
        Response::error('Nick must be at least 2 characters.', 400);
    }
    if (mb_strlen($nick) > 30) {
        Response::error('Nick must be 30 characters or less.', 400);
    }
    if (!preg_match('/^[a-zA-Z0-9_\-]+$/', $nick)) {
        Response::error('Nick can only contain letters, numbers, underscores and hyphens.', 400);
    }

    // Check uniqueness
    $checkStmt = $db->prepare(
        'SELECT id FROM players WHERE nick = :nick AND id != :id LIMIT 1'
    );
    $checkStmt->execute([':nick' => $nick, ':id' => $playerId]);
    if ($checkStmt->fetch()) {
        Response::error('Nick already taken.', 409);
    }

    // Update
    $updateStmt = $db->prepare(
        'UPDATE players SET nick = :nick WHERE id = :id'
    );
    $updateStmt->execute([':nick' => $nick, ':id' => $playerId]);

    // Issue a fresh JWT with updated nick
    $newJwt = JWT::encode([
        'sub'      => $playerId,
        'nick'     => $nick,
        'provider' => $player['provider'] ?? '',
    ]);

    Response::json([
        'id'      => $playerId,
        'nick'    => $nick,
        'updated' => true,
        'jwt'     => $newJwt,
    ]);
}

// ── GET: Player profile & stats ───────────────────────────────
$stmt = $db->prepare(
    'SELECT id, nick, oauth_provider, created_at FROM players WHERE id = :id LIMIT 1'
);
$stmt->execute([':id' => $playerId]);
$playerData = $stmt->fetch();

if (!$playerData) {
    Response::error('Player not found.', 404);
}

// Score stats
$statsStmt = $db->prepare(
    'SELECT
        COUNT(*)         AS games_played,
        COALESCE(MAX(score), 0)  AS best_score,
        COALESCE(ROUND(AVG(score)), 0) AS avg_score,
        COALESCE(MAX(distance), 0) AS max_distance,
        COALESCE(SUM(distance), 0) AS total_distance
     FROM scores
     WHERE player_id = :pid'
);
$statsStmt->execute([':pid' => $playerId]);
$stats = $statsStmt->fetch();

// Global rank
$bestScore = (int) ($stats['best_score'] ?? 0);
$rank = null;

if ($bestScore > 0) {
    $rankStmt = $db->prepare(
        'SELECT COUNT(DISTINCT player_id) + 1 AS rank
         FROM scores
         WHERE player_id != :pid
         GROUP BY player_id
         HAVING MAX(score) > :best'
    );
    $rankStmt->execute([':pid' => $playerId, ':best' => $bestScore]);
    $rank = $rankStmt->rowCount() + 1;
}

// Recent scores (last 10)
$recentStmt = $db->prepare(
    'SELECT score, distance, played_at
     FROM scores
     WHERE player_id = :pid
     ORDER BY played_at DESC
     LIMIT 10'
);
$recentStmt->execute([':pid' => $playerId]);
$recent = $recentStmt->fetchAll();

$recent = array_map(function ($row) {
    return [
        'score'     => (int) $row['score'],
        'distance'  => (int) $row['distance'],
        'played_at' => $row['played_at'],
    ];
}, $recent);

Response::json([
    'id'             => (int) $playerData['id'],
    'nick'           => $playerData['nick'],
    'provider'       => $playerData['oauth_provider'],
    'created_at'     => $playerData['created_at'],
    'best_score'     => (int) ($stats['best_score'] ?? 0),
    'games_played'   => (int) ($stats['games_played'] ?? 0),
    'avg_score'      => (int) ($stats['avg_score'] ?? 0),
    'max_distance'   => (int) ($stats['max_distance'] ?? 0),
    'total_distance' => (int) ($stats['total_distance'] ?? 0),
    'global_rank'    => $rank,
    'recent_scores'  => $recent,
]);
