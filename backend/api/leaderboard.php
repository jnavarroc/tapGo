<?php
/**
 * TapGo API — GET /api/leaderboard
 *
 * Returns the global leaderboard (top players by best score).
 * Optionally highlights the current player's position.
 *
 * Query: ?top=50
 * Response: {
 *   "leaderboard": [ { "rank": 1, "nick": "...", "best_score": n, "games_played": n } ],
 *   "player_rank": { "rank": n, "nick": "...", "best_score": n } | null
 * }
 */

declare(strict_types=1);

require_once __DIR__ . '/../helpers/Database.php';
require_once __DIR__ . '/../helpers/JWT.php';
require_once __DIR__ . '/../helpers/Response.php';

Response::requireMethod('GET');

$db  = Database::connect();
$top = max(1, min(100, (int) ($_GET['top'] ?? 50)));

// ── Global leaderboard ───────────────────────────────────────
$stmt = $db->prepare(
    'SELECT
        player_id,
        nick,
        best_score,
        games_played,
        avg_score,
        last_played
     FROM v_leaderboard
     ORDER BY best_score DESC
     LIMIT :top'
);
$stmt->bindValue(':top', $top, PDO::PARAM_INT);
$stmt->execute();
$rows = $stmt->fetchAll();

$leaderboard = [];
$rank = 1;
foreach ($rows as $row) {
    $leaderboard[] = [
        'rank'         => $rank++,
        'player_id'    => (int) $row['player_id'],
        'nick'         => $row['nick'],
        'best_score'   => (int) $row['best_score'],
        'games_played' => (int) $row['games_played'],
        'avg_score'    => (int) $row['avg_score'],
        'last_played'  => $row['last_played'],
    ];
}

// ── Current player's rank (if authenticated) ─────────────────
$playerRank = null;
$playerPayload = JWT::getPlayer();

if ($playerPayload !== null) {
    $playerId = (int) $playerPayload['sub'];

    // Check if player already appears in the top
    $found = false;
    foreach ($leaderboard as $entry) {
        if ($entry['player_id'] === $playerId) {
            $playerRank = $entry;
            $found = true;
            break;
        }
    }

    // If not in top, calculate their rank
    if (!$found) {
        // Get player's best score
        $bestStmt = $db->prepare(
            'SELECT MAX(score) AS best_score FROM scores WHERE player_id = :pid'
        );
        $bestStmt->execute([':pid' => $playerId]);
        $bestRow = $bestStmt->fetch();
        $playerBest = (int) ($bestRow['best_score'] ?? 0);

        if ($playerBest > 0) {
            // Count how many players have a higher best score
            $rankStmt = $db->prepare(
                'SELECT COUNT(DISTINCT s.player_id) + 1 AS player_rank
                 FROM scores s
                 WHERE s.player_id != :pid
                 GROUP BY s.player_id
                 HAVING MAX(s.score) > :best'
            );
            $rankStmt->execute([':pid' => $playerId, ':best' => $playerBest]);
            $rankCount = $rankStmt->rowCount() + 1;

            // Player stats
            $statsStmt = $db->prepare(
                'SELECT nick FROM players WHERE id = :pid LIMIT 1'
            );
            $statsStmt->execute([':pid' => $playerId]);
            $playerData = $statsStmt->fetch();

            $gamesStmt = $db->prepare(
                'SELECT COUNT(*) AS games, ROUND(AVG(score)) AS avg_score FROM scores WHERE player_id = :pid'
            );
            $gamesStmt->execute([':pid' => $playerId]);
            $gamesData = $gamesStmt->fetch();

            $playerRank = [
                'rank'         => $rankCount,
                'player_id'    => $playerId,
                'nick'         => $playerData['nick'] ?? '',
                'best_score'   => $playerBest,
                'games_played' => (int) ($gamesData['games'] ?? 0),
                'avg_score'    => (int) ($gamesData['avg_score'] ?? 0),
            ];
        }
    }
}

Response::json([
    'leaderboard'  => $leaderboard,
    'player_rank'  => $playerRank,
    'total_players' => count($leaderboard),
]);
