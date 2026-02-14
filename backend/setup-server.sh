#!/bin/bash
# ============================================================
# TapGo Backend — Server Setup Script
# Ubuntu 22.04 LTS
#
# Usage: sudo bash setup-server.sh
# ============================================================

set -euo pipefail

echo "============================================"
echo "  TapGo Backend — Ubuntu 22.04 LTS Setup"
echo "============================================"
echo ""

# ── Check root ───────────────────────────────────────────────
if [[ $EUID -ne 0 ]]; then
   echo "❌ This script must be run as root (sudo)"
   exit 1
fi

# ── System update ────────────────────────────────────────────
echo "📦 Updating system packages..."
apt update && apt upgrade -y

# ── Install Apache ───────────────────────────────────────────
echo "🌐 Installing Apache..."
apt install -y apache2
systemctl enable apache2
systemctl start apache2

# Enable required Apache modules
a2enmod rewrite headers ssl
systemctl restart apache2

# ── Install PHP 8.1+ ────────────────────────────────────────
echo "🐘 Installing PHP..."
apt install -y php php-cli php-mysql php-curl php-json php-mbstring php-xml php-zip libapache2-mod-php

echo "   PHP version: $(php -v | head -n1)"

# ── Install MySQL 8 ─────────────────────────────────────────
echo "🗄️  Installing MySQL..."
apt install -y mysql-server mysql-client

systemctl enable mysql
systemctl start mysql

# ── Install additional tools ─────────────────────────────────
echo "🔧 Installing additional tools..."
apt install -y curl git ufw certbot python3-certbot-apache

# ── Firewall (UFW) ──────────────────────────────────────────
echo "🔥 Configuring firewall..."
ufw allow OpenSSH
ufw allow 'Apache Full'
ufw --force enable
ufw status

# ── Create MySQL database and user ───────────────────────────
echo ""
echo "🗄️  Setting up MySQL database..."

# Generate random password
DB_PASS=$(openssl rand -base64 32 | tr -d '/+=' | head -c 32)

mysql -u root <<EOSQL
CREATE DATABASE IF NOT EXISTS tapgo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'tapgo_user'@'localhost' IDENTIFIED BY '${DB_PASS}';
GRANT ALL PRIVILEGES ON tapgo.* TO 'tapgo_user'@'localhost';
FLUSH PRIVILEGES;
EOSQL

echo "   ✅ Database 'tapgo' created"
echo "   ✅ User 'tapgo_user' created"
echo ""
echo "   ⚠️  DATABASE PASSWORD: ${DB_PASS}"
echo "   📝 Save this password! You'll need it for .env.php"
echo ""

# ── Import schema ────────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SCHEMA_FILE="${SCRIPT_DIR}/db/schema.sql"

if [[ -f "$SCHEMA_FILE" ]]; then
    echo "📋 Importing database schema..."
    mysql -u tapgo_user -p"${DB_PASS}" tapgo < "$SCHEMA_FILE"
    echo "   ✅ Schema imported"
else
    echo "   ⚠️  Schema file not found at ${SCHEMA_FILE}"
    echo "   Run manually: mysql -u tapgo_user -p tapgo < backend/db/schema.sql"
fi

# ── Deploy backend files ────────────────────────────────────
DEPLOY_DIR="/var/www/tapgo"
echo ""
echo "📁 Deploying backend to ${DEPLOY_DIR}..."

mkdir -p "${DEPLOY_DIR}"
cp -r "${SCRIPT_DIR}"/* "${DEPLOY_DIR}"/
cp "${SCRIPT_DIR}/.htaccess" "${DEPLOY_DIR}/"

# Create .env.php from example
if [[ ! -f "${DEPLOY_DIR}/config/.env.php" ]]; then
    cp "${DEPLOY_DIR}/config/.env.example.php" "${DEPLOY_DIR}/config/.env.php"
    # Replace DB password in .env.php
    sed -i "s/CHANGE_ME_STRONG_PASSWORD/${DB_PASS}/g" "${DEPLOY_DIR}/config/.env.php"
    # Generate JWT secret
    JWT_SECRET=$(openssl rand -base64 64 | tr -d '/+=\n' | head -c 64)
    sed -i "s/CHANGE_ME_RANDOM_64_CHAR_STRING_HERE/${JWT_SECRET}/g" "${DEPLOY_DIR}/config/.env.php"
    echo "   ✅ .env.php created with generated credentials"
fi

# Set permissions
chown -R www-data:www-data "${DEPLOY_DIR}"
chmod -R 750 "${DEPLOY_DIR}"
chmod 640 "${DEPLOY_DIR}/config/.env.php"

echo "   ✅ Files deployed and permissions set"

# ── Apache Virtual Host ──────────────────────────────────────
echo ""
echo "🌐 Configuring Apache virtual host..."

VHOST_FILE="/etc/apache2/sites-available/tapgo.conf"

cat > "${VHOST_FILE}" <<'EOVHOST'
<VirtualHost *:80>
    ServerName tapgo.example.com
    # ServerAlias www.tapgo.example.com

    DocumentRoot /var/www/tapgo
    DirectoryIndex index.php

    <Directory /var/www/tapgo>
        AllowOverride All
        Require all granted

        # Security: block access to sensitive directories
        <IfModule mod_rewrite.c>
            RewriteEngine On
            RewriteRule ^config/ - [F,L]
            RewriteRule ^helpers/ - [F,L]
            RewriteRule ^db/ - [F,L]
        </IfModule>
    </Directory>

    # Block access to .env and .sql files
    <FilesMatch "\.(env|sql|sh)$">
        Require all denied
    </FilesMatch>

    # Logging
    ErrorLog ${APACHE_LOG_DIR}/tapgo-error.log
    CustomLog ${APACHE_LOG_DIR}/tapgo-access.log combined
</VirtualHost>
EOVHOST

a2dissite 000-default.conf 2>/dev/null || true
a2ensite tapgo.conf
systemctl reload apache2

echo "   ✅ Virtual host configured"

# ── Summary ──────────────────────────────────────────────────
echo ""
echo "============================================"
echo "  ✅ TapGo Backend Setup Complete!"
echo "============================================"
echo ""
echo "  📁 Backend deployed to:  ${DEPLOY_DIR}"
echo "  🗄️  Database:            tapgo"
echo "  👤 DB User:              tapgo_user"
echo "  🔑 DB Password:          ${DB_PASS}"
echo ""
echo "  📝 Next steps:"
echo "  1. Edit ${DEPLOY_DIR}/config/.env.php"
echo "     - Set GOOGLE_CLIENT_ID"
echo "     - Set FACEBOOK_APP_ID and FACEBOOK_APP_SECRET"
echo "     - Update ServerName in ${VHOST_FILE}"
echo ""
echo "  2. Set up SSL (HTTPS):"
echo "     sudo certbot --apache -d tapgo.example.com"
echo ""
echo "  3. Test the API:"
echo "     curl http://localhost/api/health"
echo ""
echo "  4. Restrict CORS_ORIGIN in .env.php for production"
echo ""
echo "============================================"
