<?php
/**
 * TapGo — Database Connection (PDO singleton)
 */

declare(strict_types=1);

class Database
{
    private static ?PDO $pdo = null;

    /**
     * Get the PDO instance (singleton).
     */
    public static function connect(): PDO
    {
        if (self::$pdo !== null) {
            return self::$pdo;
        }

        $cfg = require __DIR__ . '/../config/.env.php';

        $dsn = sprintf(
            'mysql:host=%s;port=%d;dbname=%s;charset=%s',
            $cfg['DB_HOST'],
            $cfg['DB_PORT'],
            $cfg['DB_NAME'],
            $cfg['DB_CHARSET']
        );

        self::$pdo = new PDO($dsn, $cfg['DB_USER'], $cfg['DB_PASS'], [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci",
        ]);

        return self::$pdo;
    }

    /**
     * Prevent cloning & unserialization.
     */
    private function __construct() {}
    private function __clone() {}
}
