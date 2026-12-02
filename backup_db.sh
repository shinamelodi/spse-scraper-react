#!/bin/bash
# scripts/backup_db.sh

#!/bin/bash
# Database backup script

BACKUP_DIR="/backups"
DB_NAME="procurement_db"
DB_USER="procurement_user"
DATE=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/procurement_$DATE.sql"

# Create backup directory if not exists
mkdir -p $BACKUP_DIR

# Perform backup
PGPASSWORD=$DB_PASSWORD pg_dump -h localhost -U $DB_USER $DB_NAME > $BACKUP_FILE

# Compress backup
gzip $BACKUP_FILE

# Keep only last 30 days of backups
find $BACKUP_DIR -name "procurement_*.sql.gz" -mtime +30 -delete

echo "Backup completed: $BACKUP_FILE.gz"