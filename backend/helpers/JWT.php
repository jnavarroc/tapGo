<?php
/**
 * TapGo — JWT Helper (HMAC-SHA256, no external dependencies)
 */

declare(strict_types=1);

class JWT
{
    /**
     * Encode a payload into a JWT token.
     *
     * @param array $payload Data to encode
     * @return string JWT token
     */
    public static function encode(array $payload): string
    {
        $cfg = require __DIR__ . '/../config/.env.php';
        $secret = $cfg['JWT_SECRET'];

        $header = self::base64url(json_encode([
            'alg' => 'HS256',
            'typ' => 'JWT',
        ]));

        // Add standard claims if not already set
        if (!isset($payload['iat'])) {
            $payload['iat'] = time();
        }
        if (!isset($payload['exp'])) {
            $payload['exp'] = time() + ($cfg['JWT_TTL'] ?? 86400);
        }

        $body = self::base64url(json_encode($payload));

        $signature = self::base64url(
            hash_hmac('sha256', "$header.$body", $secret, true)
        );

        return "$header.$body.$signature";
    }

    /**
     * Decode and validate a JWT token.
     *
     * @param string $token JWT token
     * @return array|null Decoded payload or null if invalid
     */
    public static function decode(string $token): ?array
    {
        $cfg = require __DIR__ . '/../config/.env.php';
        $secret = $cfg['JWT_SECRET'];

        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        [$header, $body, $signature] = $parts;

        // Verify signature
        $expected = self::base64url(
            hash_hmac('sha256', "$header.$body", $secret, true)
        );

        if (!hash_equals($expected, $signature)) {
            return null;
        }

        $payload = json_decode(self::base64urlDecode($body), true);
        if (!is_array($payload)) {
            return null;
        }

        // Check expiration
        if (isset($payload['exp']) && $payload['exp'] < time()) {
            return null;
        }

        return $payload;
    }

    /**
     * Extract JWT token from Authorization header.
     *
     * @return string|null Token or null
     */
    public static function fromRequest(): ?string
    {
        $header = $_SERVER['HTTP_AUTHORIZATION']
            ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
            ?? '';

        if (preg_match('/^Bearer\s+(.+)$/i', $header, $m)) {
            return $m[1];
        }

        return null;
    }

    /**
     * Get authenticated player from current request.
     *
     * @return array|null Player payload or null
     */
    public static function getPlayer(): ?array
    {
        $token = self::fromRequest();
        if ($token === null) {
            return null;
        }
        return self::decode($token);
    }

    // ── Helpers ──────────────────────────────────────────────

    private static function base64url(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private static function base64urlDecode(string $data): string
    {
        $remainder = strlen($data) % 4;
        if ($remainder) {
            $data .= str_repeat('=', 4 - $remainder);
        }
        return base64_decode(strtr($data, '-_', '+/'));
    }
}
