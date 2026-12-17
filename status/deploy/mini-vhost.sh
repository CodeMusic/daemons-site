#!/bin/bash
# T-885: status.daemons.codemusic.ca's virtual host on the Mac mini's Apache, proxying to roverbyteseer (10.0.0.136:4787).
# Run on the mini as codemusic (from roverbyteseer: ssh mini 'bash -s' < status/deploy/mini-vhost.sh). Safe to run again:
#   1. writes port 80 (the certificate's challenge, then a redirect to https);
#   2. once the name resolves, gets its own certificate (as THE BLOG did) and adds port 443;
#   3. reloads Apache only if its config passes its test.
set -euo pipefail
NAME=status.daemons.codemusic.ca
CONF=/etc/apache2/other/daemons-status.conf
CERTBOT=/Users/codemusic/certbot/venv/bin/certbot
TMP=$(mktemp)

write() {
  cat > "$TMP" <<EOF
# T-885 (the user, 2026-12-17): $NAME -> the status page on roverbyteseer (10.0.0.136:4787, the login agent
# ca.codemusic.daemons-status, CodeMusic/daemons-site's status/). Public: it shows only what the public sites answer.
<VirtualHost *:80>
    ServerName $NAME
    Alias /.well-known/acme-challenge/ "/var/www/letsencrypt/.well-known/acme-challenge/"
    <Directory "/var/www/letsencrypt/.well-known/acme-challenge/">
        Options None
        AllowOverride None
        Require all granted
    </Directory>
    RewriteEngine On
    RewriteCond %{REQUEST_URI} !^/\.well-known/acme-challenge/ [NC]
    RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]
</VirtualHost>
EOF
  if [ "$1" = with443 ]; then cat >> "$TMP" <<EOF

<VirtualHost *:443>
    ServerName $NAME
    SSLEngine on
    SSLCertificateFile /etc/letsencrypt/live/$NAME/fullchain.pem
    SSLCertificateKeyFile /etc/letsencrypt/live/$NAME/privkey.pem
    Header always set X-Content-Type-Options "nosniff"
    ProxyPreserveHost On
    ProxyRequests Off
    RequestHeader set X-Forwarded-Proto "https"
    ProxyPass        /  http://10.0.0.136:4787/ connectiontimeout=10 timeout=30
    ProxyPassReverse /  http://10.0.0.136:4787/
    ErrorLog  /private/var/log/apache2/daemons-status_error.log
    CustomLog /private/var/log/apache2/daemons-status_access.log combined
</VirtualHost>
EOF
  fi
  chmod 644 "$TMP"
  sudo /bin/mv "$TMP" "$CONF"
}

reload() {
  if sudo /usr/sbin/apachectl -t 2>/dev/null; then sudo /usr/sbin/apachectl graceful; echo "apache reloaded"
  else echo "apache's config did not pass its test; not reloaded"; sudo /usr/sbin/apachectl -t; exit 1; fi
}

if sudo "$CERTBOT" certificates --cert-name "$NAME" 2>/dev/null | grep -q "Certificate Name: $NAME"; then
  write with443; reload; echo "$NAME: port 80 and 443"; exit 0
fi
write only80; reload
if ! host "$NAME" >/dev/null 2>&1; then echo "$NAME: port 80 only; no DNS yet, so no certificate"; exit 0; fi
sudo "$CERTBOT" certonly --webroot -w /var/www/letsencrypt -d "$NAME" --non-interactive --quiet
TMP=$(mktemp); write with443; reload
echo "$NAME: certificate issued; port 80 and 443"
