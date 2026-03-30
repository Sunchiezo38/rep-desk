#!/bin/bash
set -e
echo "=== Rep Desk Deploy ==="
echo "1. Building frontend..."
npm run build
echo "2. Starting services..."
docker compose -f docker-compose.prod.yml up -d --build
echo "=== Deploy complete ==="
echo "Frontend: http://localhost"
echo "API: http://localhost/api/health"
