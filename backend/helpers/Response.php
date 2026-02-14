<?php
/**
 * TapGo — HTTP Response Helper
 */

declare(strict_types=1);

class Response
{
    /**
     * Send a JSON response and exit.
     */
    public static function json(mixed $data, int $status = 200): never
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($data, JSON_UNESCAPED_UNICODE);
        exit;
    }

    /**
     * Send a JSON error and exit.
     */
    public static function error(string $message, int $status = 400): never
    {
        self::json(['error' => $message], $status);
    }

    /**
     * Require the request to be authenticated. Returns player payload.
     *
     * @return array Player data from JWT
     */
    public static function requireAuth(): array
    {
        $player = JWT::getPlayer();
        if ($player === null) {
            self::error('Unauthorized', 401);
        }
        return $player;
    }

    /**
     * Get JSON body from the request.
     *
     * @return array Parsed body
     */
    public static function bodyJson(): array
    {
        $raw = file_get_contents('php://input');
        $data = json_decode($raw ?: '', true);
        if (!is_array($data)) {
            return [];
        }
        return $data;
    }

    /**
     * Assert that the request method matches.
     */
    public static function requireMethod(string ...$methods): void
    {
        $current = $_SERVER['REQUEST_METHOD'];
        if (!in_array($current, $methods, true)) {
            self::error('Method Not Allowed', 405);
        }
    }
}
