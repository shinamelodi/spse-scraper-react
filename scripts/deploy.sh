#!/bin/bash
# scripts/deploy.sh

#!/bin/bash
set -e

echo "🚀 Starting deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m'

# Load environment variables
source .env.production

# Backup database
echo "📦 Backing up database..."
./scripts/backup_db.sh

# Pull latest changes
echo "📥 Pulling latest changes..."
git pull origin main

# Build and deploy with Docker
echo "🐳 Building Docker images..."
docker-compose -f docker/docker-compose.yml build

echo "🔄 Restarting containers..."
docker-compose -f docker/docker-compose.yml down
docker-compose -f docker/docker-compose.yml up -d

# Run database migrations
echo "🗄️ Running database migrations..."
docker exec procurement_backend flask db upgrade

# Wait for services to be ready
echo "⏳ Waiting for services..."
sleep 10

# Health check
echo "🏥 Running health check..."
if curl -f http://localhost:5000/health; then
    echo -e "${GREEN}✅ Deployment successful!${NC}"
else
    echo -e "${RED}❌ Health check failed! Rolling back...${NC}"
    docker-compose -f docker/docker-compose.yml down
    docker-compose -f docker/docker-compose.yml up -d
    exit 1
fi

# Clean up old images
echo "🧹 Cleaning up old images..."
docker image prune -f

echo "✅ Deployment completed!"