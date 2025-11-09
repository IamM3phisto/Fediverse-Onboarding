#!/bin/bash

echo "🛑 Stopping Mastodon Backend Docker containers..."

# Stop and remove containers
docker-compose down

# Remove volumes (optional - uncomment if you want to clear data)
# docker-compose down -v

echo "✅ Docker containers stopped and removed."
echo "💾 Data is preserved in volumes."
echo ""
echo "To completely clean up (including data), run:"
echo "   docker-compose down -v"
echo "   docker system prune -f" 