# docker/docker-manage.sh
#!/bin/bash

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Load environment variables
if [ -f "$SCRIPT_DIR/.env" ]; then
    export $(cat "$SCRIPT_DIR/.env" | grep -v '^#' | xargs)
fi

# Functions
start_services() {
    echo -e "${GREEN}Starting all services...${NC}"
    docker-compose up -d
    echo -e "${GREEN}Services started!${NC}"
    show_status
}

stop_services() {
    echo -e "${YELLOW}Stopping all services...${NC}"
    docker-compose down
    echo -e "${GREEN}Services stopped!${NC}"
}

restart_services() {
    echo -e "${YELLOW}Restarting all services...${NC}"
    docker-compose restart
    echo -e "${GREEN}Services restarted!${NC}"
}

show_status() {
    echo -e "${GREEN}Container Status:${NC}"
    docker-compose ps
}

show_logs() {
    if [ -z "$1" ]; then
        docker-compose logs -f --tail=100
    else
        docker-compose logs -f --tail=100 "$1"
    fi
}

rebuild_services() {
    echo -e "${YELLOW}Rebuilding and restarting services...${NC}"
    docker-compose down
    docker-compose build --no-cache
    docker-compose up -d
    echo -e "${GREEN}Services rebuilt and started!${NC}"
}

backup_database() {
    echo -e "${YELLOW}Backing up database...${NC}"
    BACKUP_FILE="$SCRIPT_DIR/backups/procurement_$(date +%Y%m%d_%H%M%S).sql"
    docker exec procurement_postgres pg_dump -U ${DB_USER:-procurement_user} ${DB_NAME:-procurement_db} > "$BACKUP_FILE"
    gzip "$BACKUP_FILE"
    echo -e "${GREEN}Backup created: ${BACKUP_FILE}.gz${NC}"
}

restore_database() {
    if [ -z "$1" ]; then
        echo -e "${RED}Please specify backup file to restore${NC}"
        echo "Usage: $0 restore <backup_file>"
        exit 1
    fi
    
    echo -e "${YELLOW}Restoring database from $1...${NC}"
    gunzip -c "$1" | docker exec -i procurement_postgres psql -U ${DB_USER:-procurement_user} ${DB_NAME:-procurement_db}
    echo -e "${GREEN}Database restored!${NC}"
}

shell_backend() {
    docker exec -it procurement_backend /bin/bash
}

shell_postgres() {
    docker exec -it procurement_postgres psql -U ${DB_USER:-procurement_user} ${DB_NAME:-procurement_db}
}

cleanup() {
    echo -e "${YELLOW}Cleaning up unused Docker resources...${NC}"
    docker system prune -f
    docker volume prune -f
    echo -e "${GREEN}Cleanup completed!${NC}"
}

# Help
show_help() {
    echo "Procurement Insight Docker Management Script"
    echo ""
    echo "Usage: $0 [command]"
    echo ""
    echo "Commands:"
    echo "  start       - Start all services"
    echo "  stop        - Stop all services"
    echo "  restart     - Restart all services"
    echo "  status      - Show container status"
    echo "  logs [svc]  - Show logs (optional: service name)"
    echo "  rebuild     - Rebuild and restart all services"
    echo "  backup      - Backup database"
    echo "  restore     - Restore database from backup"
    echo "  shell-be    - Open shell in backend container"
    echo "  shell-db    - Open PostgreSQL shell"
    echo "  cleanup     - Cleanup unused Docker resources"
    echo "  help        - Show this help message"
}

# Main
case "$1" in
    start)
        start_services
        ;;
    stop)
        stop_services
        ;;
    restart)
        restart_services
        ;;
    status)
        show_status
        ;;
    logs)
        show_logs "$2"
        ;;
    rebuild)
        rebuild_services
        ;;
    backup)
        backup_database
        ;;
    restore)
        restore_database "$2"
        ;;
    shell-be)
        shell_backend
        ;;
    shell-db)
        shell_postgres
        ;;
    cleanup)
        cleanup
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        echo -e "${RED}Unknown command: $1${NC}"
        show_help
        exit 1
        ;;
esac