<?php
/**
 * TapGo — Environment Configuration
 *
 * Copy this file to .env.php and adjust values for your environment.
 * NEVER commit .env.php to version control.
 */

return [
    // ── Database ──────────────────────────────────────────────
    'DB_HOST'     => '127.0.0.1',
    'DB_PORT'     => 3306,
    'DB_NAME'     => 'tapgo',
    'DB_USER'     => 'tapgo_user',
    'DB_PASS'     => 'CHANGE_ME_STRONG_PASSWORD',
    'DB_CHARSET'  => 'utf8mb4',

    // ── JWT ───────────────────────────────────────────────────
    'JWT_SECRET'  => 'CHANGE_ME_RANDOM_64_CHAR_STRING_HERE',
    'JWT_TTL'     => 86400 * 30, // 30 days in seconds

    // ── OAuth Client IDs (for token validation) ───────────────
    'GOOGLE_CLIENT_ID'   => 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com',
    'FACEBOOK_APP_ID'    => 'YOUR_FACEBOOK_APP_ID',
    'FACEBOOK_APP_SECRET'=> 'YOUR_FACEBOOK_APP_SECRET',

    // ── CORS ──────────────────────────────────────────────────
    'CORS_ORIGIN' => '*', // Restrict in production

    // ── App ───────────────────────────────────────────────────
    'APP_ENV'     => 'production', // production | development
    'APP_DEBUG'   => false,
];
