<?php
/**
 * TapGo — Development Environment Configuration (Docker)
 *
 * This file is mounted into the container by docker-compose.
 * DO NOT use these credentials in production.
 */

return [
    // ── Database (Docker service "db") ────────────────────────
    'DB_HOST'     => 'db',        // Docker service name
    'DB_PORT'     => 3306,
    'DB_NAME'     => 'tapgo',
    'DB_USER'     => 'tapgo_user',
    'DB_PASS'     => 'tapgo_dev_password',
    'DB_CHARSET'  => 'utf8mb4',

    // ── JWT ───────────────────────────────────────────────────
    'JWT_SECRET'  => 'dev_jwt_secret_not_for_production_use_only_local_testing_64chars!!',
    'JWT_TTL'     => 86400 * 30, // 30 days

    // ── OAuth (replace with real values to test login) ────────
    'GOOGLE_CLIENT_ID'    => 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com',
    'FACEBOOK_APP_ID'     => 'YOUR_FACEBOOK_APP_ID',
    'FACEBOOK_APP_SECRET' => 'YOUR_FACEBOOK_APP_SECRET',

    // ── CORS ──────────────────────────────────────────────────
    'CORS_ORIGIN' => '*',

    // ── App ───────────────────────────────────────────────────
    'APP_ENV'     => 'development',
    'APP_DEBUG'   => true,
];
