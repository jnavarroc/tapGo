#!/bin/bash
# ============================================================
# TapGo — Seed database with test data for local development
# Usage: docker compose exec api bash /var/www/html/db/seed.sh
#   or:  bash docker/seed.sh (from host with mysql client)
# ============================================================

set -euo pipefail

MYSQL_CMD="mysql -h db -u tapgo_user -ptapgo_dev_password tapgo"

echo "🌱 Seeding TapGo database with test data..."

$MYSQL_CMD <<'EOSQL'

-- Test players
INSERT IGNORE INTO players (id, oauth_provider, oauth_id, nick) VALUES
(1, 'google',   'google_test_001',   'StarRunner'),
(2, 'google',   'google_test_002',   'PixelJumper'),
(3, 'facebook', 'facebook_test_001', 'CloudDash'),
(4, 'google',   'google_test_003',   'NeonTap'),
(5, 'facebook', 'facebook_test_002', 'SkyWalker42'),
(6, 'google',   'google_test_004',   'TurboFinger'),
(7, 'facebook', 'facebook_test_003', 'PastelPro'),
(8, 'google',   'google_test_005',   'SwiftTap'),
(9, 'facebook', 'facebook_test_004', 'BounceKing'),
(10, 'google',  'google_test_006',   'ZenRunner');

-- Test scores (multiple games per player)
INSERT INTO scores (player_id, score, distance, played_at) VALUES
-- StarRunner (best: 4200)
(1, 1200, 3400, '2026-02-10 10:00:00'),
(1, 2800, 7200, '2026-02-11 14:30:00'),
(1, 4200, 11000, '2026-02-12 09:15:00'),
(1, 3100, 8500, '2026-02-13 18:00:00'),
-- PixelJumper (best: 5100)
(2, 800,  2100, '2026-02-10 11:00:00'),
(2, 3500, 9000, '2026-02-11 16:00:00'),
(2, 5100, 13500, '2026-02-12 20:00:00'),
-- CloudDash (best: 3800)
(3, 1500, 4200, '2026-02-10 12:00:00'),
(3, 3800, 10000, '2026-02-11 15:00:00'),
(3, 2200, 6000, '2026-02-13 10:00:00'),
-- NeonTap (best: 6800)
(4, 4500, 12000, '2026-02-10 09:00:00'),
(4, 6800, 18000, '2026-02-12 21:00:00'),
(4, 5200, 14000, '2026-02-13 12:00:00'),
-- SkyWalker42 (best: 2900)
(5, 900,  2500, '2026-02-11 10:00:00'),
(5, 2900, 7800, '2026-02-12 14:00:00'),
-- TurboFinger (best: 7500)
(6, 3200, 8800, '2026-02-10 16:00:00'),
(6, 7500, 20000, '2026-02-13 08:00:00'),
(6, 6100, 16500, '2026-02-13 22:00:00'),
-- PastelPro (best: 4600)
(7, 2100, 5800, '2026-02-11 11:00:00'),
(7, 4600, 12200, '2026-02-12 17:00:00'),
-- SwiftTap (best: 3300)
(8, 1800, 4900, '2026-02-10 13:00:00'),
(8, 3300, 9100, '2026-02-12 15:00:00'),
(8, 2700, 7400, '2026-02-13 19:00:00'),
-- BounceKing (best: 8200)
(9, 5500, 14800, '2026-02-11 09:00:00'),
(9, 8200, 22000, '2026-02-12 22:00:00'),
(9, 7100, 19000, '2026-02-13 16:00:00'),
-- ZenRunner (best: 1700)
(10, 600,  1800, '2026-02-12 10:00:00'),
(10, 1700, 4600, '2026-02-13 14:00:00');

EOSQL

echo "✅ Seed complete! 10 players, 30 scores inserted."
echo ""
echo "🏆 Leaderboard preview:"
$MYSQL_CMD -e "SELECT nick, best_score, games_played FROM v_leaderboard LIMIT 10;"
