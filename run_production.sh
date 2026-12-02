#!/bin/bash

# Production runner script
set -e

echo "🚀 Starting SPSE Scraper Backend in Production Mode"

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '^#' | xargs)
    echo "✅ Loaded environment variables from .env"
else
    echo "⚠️ Warning: .env file not found"
fi

# Check if required env vars are set
if [ -z "$SECRET_KEY" ]; then
    echo "❌ ERROR: SECRET_KEY not set in environment"
    exit 1
fi

if [ -z "$JWT_SECRET_KEY" ]; then
    echo "❌ ERROR: JWT_SECRET_KEY not set in environment"
    exit 1
fi

# Create logs directory if not exists
mkdir -p logs

echo "📊 Environment: $FLASK_ENV"
echo "🔗 Host: 0.0.0.0:5000"
echo "👷 Workers: 4"
echo "⏱️ Timeout: 120 seconds"

# Start gunicorn
exec gunicorn --bind 0.0.0.0:5000 \
              --workers 4 \
              --worker-class gevent \
              --timeout 120 \
              --keepalive 5 \
              --access-logfile logs/access.log \
              --error-logfile logs/error.log \
              --log-level info \
              --capture-output \
              wsgi:app