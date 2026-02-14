<?php
/**
 * TapGo API — /api/scores
 *
 * POST /api/scores  — Save a new score (requires auth)
 *   Body: { "score": 1234, "distance": 5678 }
 *   Response: { "id": n, "score": n, "distance": n, "best": bool }
 *
 * GET /api/scores   — Get current player's score history (requires auth)
 *   Query: ?limit=20&offset=0
 *   Response: { "scores": [...], "total": n }
 */

declare(strict_types=1);

require_once __DIR__ . '/../helpers/Database.php';
require_once __DIR__ . '/../helpers/JWT.php';
require_once __DIR__ . '/../helpers/Response.php';

Response::requireMethod('GET', 'POST');

$player = Response::requireAuth();
$playerId = (int) $player['sub'];
$db = Database::connect();

// ── POST: Save new score ──────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = Response::bodyJson();

    $score    = (int) ($body['score']    ?? 0);
    $distance = (int) ($body['distance'] ?? 0);

    if ($score < 0) {
        Response::error('Score must be non-negative.', 400);
    }

    // Insert score
    $stmt = $db->prepare(
        'INSERT INTO scores (player_id, score, distance) VALUES (:player_id, :score, :distance)'
    );
    $stmt->execute([
        ':player_id' => $playerId,
        ':score'     => $score,
        ':distance'  => $distance,
    ]);

    $scoreId = (int) $db->lastInsertId();

    // Check if it's a new personal best
    $bestStmt = $db->prepare(
        'SELECT MAX(score) AS best FROM scores WHERE player_id = :player_id AND id != :id'
    );
    $bestStmt->execute([':player_id' => $playerId, ':id' => $scoreId]);
    $previousBest = (int) ($bestStmt->fetch()['best'] ?? 0);
    $isNewBest = $score > $previousBest;

    Response::json([
        'id'       => $scoreId,
        'score'    => $score,
        'distance' => $distance,
        'best'     => $isNewBest,
    ], 201);
}

// ── GET: Player's score history ───────────────────────────────
$limit  = max(1, min(100, (int) ($_GET['limit']  ?? 20)));
$offset = max(0, (int) ($_GET['offset'] ?? 0));

// Total count
$countStmt = $db->prepare('SELECT COUNT(*) AS total FROM scores WHERE player_id = :player_id');
$countStmt->execute([':player_id' => $playerId]);
$total = (int) $countStmt->fetch()['total'];

// Paginated results
$stmt = $db->prepare(
    'SELECT id, score, distance, played_at
     FROM scores
     WHERE player_id = :player_id
     ORDER BY played_at DESC
     LIMIT :limit OFFSET :offset'
);
$stmt->bindValue(':player_id', $playerId, PDO::PARAM_INT);
$stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
$stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
$stmt->execute();
$scores = $stmt->fetchAll();

// Cast numeric fields
$scores = array_map(function ($row) {
    return [
        'id'        => (int) $row['id'],
        'score'     => (int) $row['score'],
        'distance'  => (int) $row['distance'],
        'played_at' => $row['played_at'],
    ];
}, $scores);

Response::json([
    'scores' => $scores,
    'total'  => $total,
]);
