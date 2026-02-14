-- ============================================================
-- TapGo Database Schema
-- MySQL 8.0+ / MariaDB 10.5+
-- Ubuntu 22.04 LTS
-- ============================================================

CREATE DATABASE IF NOT EXISTS tapgo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE tapgo;

-- ------------------------------------------------------------
-- Players table
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS players (
    id              INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
    oauth_provider  VARCHAR(20)     NOT NULL COMMENT 'google | facebook',
    oauth_id        VARCHAR(128)    NOT NULL COMMENT 'ID único del proveedor OAuth',
    nick            VARCHAR(30)     NOT NULL,
    created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY uq_oauth (oauth_provider, oauth_id),
    INDEX idx_nick (nick)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Scores table
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS scores (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    player_id       INT UNSIGNED    NOT NULL,
    score           INT UNSIGNED    NOT NULL DEFAULT 0,
    distance        INT UNSIGNED    NOT NULL DEFAULT 0 COMMENT 'Distancia recorrida en unidades de juego',
    played_at       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_player  (player_id),
    INDEX idx_score   (score DESC),
    INDEX idx_played  (played_at),

    CONSTRAINT fk_scores_player
        FOREIGN KEY (player_id) REFERENCES players(id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- View: Leaderboard (top scores per player — best score only)
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_leaderboard AS
SELECT
    p.id          AS player_id,
    p.nick,
    MAX(s.score)  AS best_score,
    COUNT(s.id)   AS games_played,
    ROUND(AVG(s.score)) AS avg_score,
    MAX(s.played_at) AS last_played
FROM players p
JOIN scores s ON s.player_id = p.id
GROUP BY p.id, p.nick
ORDER BY best_score DESC;
