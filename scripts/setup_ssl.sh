#!/bin/bash
# scripts/setup_ssl.sh

# Install certbot
apt-get update
apt-get install certbot python3-certbot-nginx

# Obtain certificate
certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
echo "0 0 1 * * /usr/bin/certbot renew --quiet" | crontab -