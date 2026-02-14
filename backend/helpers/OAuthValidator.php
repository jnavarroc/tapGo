<?php
/**
 * TapGo — OAuth Token Validator
 *
 * Validates OAuth tokens against Google and Facebook APIs.
 */

declare(strict_types=1);

class OAuthValidator
{
    /**
     * Validate a Google OAuth ID token.
     *
     * @param string $idToken Google ID token from client SDK
     * @return array|null User info [id, name] or null if invalid
     */
    public static function validateGoogle(string $idToken): ?array
    {
        $cfg = require __DIR__ . '/../config/.env.php';
        $clientId = $cfg['GOOGLE_CLIENT_ID'];

        // Verify token with Google's tokeninfo endpoint
        $url = 'https://oauth2.googleapis.com/tokeninfo?id_token=' . urlencode($idToken);
        $response = self::httpGet($url);

        if ($response === null) {
            return null;
        }

        $data = json_decode($response, true);
        if (!is_array($data) || !isset($data['sub'])) {
            return null;
        }

        // Verify audience matches our client ID
        if (($data['aud'] ?? '') !== $clientId) {
            return null;
        }

        // Verify token is not expired
        if (isset($data['exp']) && (int)$data['exp'] < time()) {
            return null;
        }

        return [
            'id'   => $data['sub'],
            'name' => $data['name'] ?? $data['given_name'] ?? 'Player',
        ];
    }

    /**
     * Validate a Facebook access token.
     *
     * @param string $accessToken Facebook access token from client SDK
     * @return array|null User info [id, name] or null if invalid
     */
    public static function validateFacebook(string $accessToken): ?array
    {
        $cfg = require __DIR__ . '/../config/.env.php';
        $appId     = $cfg['FACEBOOK_APP_ID'];
        $appSecret = $cfg['FACEBOOK_APP_SECRET'];

        // Step 1: Verify the token with Facebook's debug_token endpoint
        $appToken = $appId . '|' . $appSecret;
        $debugUrl = 'https://graph.facebook.com/debug_token?'
            . http_build_query([
                'input_token'  => $accessToken,
                'access_token' => $appToken,
            ]);

        $debugResp = self::httpGet($debugUrl);
        if ($debugResp === null) {
            return null;
        }

        $debugData = json_decode($debugResp, true);
        if (!isset($debugData['data']['is_valid']) || !$debugData['data']['is_valid']) {
            return null;
        }

        // Verify it was issued for our app
        if (($debugData['data']['app_id'] ?? '') !== $appId) {
            return null;
        }

        // Step 2: Get user profile info
        $profileUrl = 'https://graph.facebook.com/me?'
            . http_build_query([
                'fields'       => 'id,name',
                'access_token' => $accessToken,
            ]);

        $profileResp = self::httpGet($profileUrl);
        if ($profileResp === null) {
            return null;
        }

        $profileData = json_decode($profileResp, true);
        if (!isset($profileData['id'])) {
            return null;
        }

        return [
            'id'   => $profileData['id'],
            'name' => $profileData['name'] ?? 'Player',
        ];
    }

    /**
     * Simple HTTP GET using cURL.
     */
    private static function httpGet(string $url): ?string
    {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 10,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_USERAGENT      => 'TapGo-Backend/1.0',
        ]);

        $result = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($result === false || $httpCode !== 200) {
            return null;
        }

        return $result;
    }
}
