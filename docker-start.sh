#!/bin/bash

echo "🐳 Starting Mastodon Backend with Docker..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop or Docker daemon."
    exit 1
fi

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null; then
    echo "❌ docker-compose not found. Please install Docker Compose."
    exit 1
fi

# Stop any existing containers
echo "🛑 Stopping existing containers..."
docker-compose down

# Build and start the services
echo "🔨 Building and starting services..."
docker-compose up --build -d

# Wait for services to be ready
echo "⏳ Waiting for backend to be ready..."
sleep 10

# Check service status
echo "📊 Checking service status..."
docker-compose ps

# Test the backend
echo "🧪 Testing backend connection..."
if curl -f http://localhost:8001/ > /dev/null 2>&1; then
    echo "✅ Backend is running successfully!"
    echo "🌐 Backend URL: http://localhost:8001"
    echo "📖 API Docs: http://localhost:8001/docs"
    echo "🔍 Health Check: http://localhost:8001/"
else
    echo "❌ Backend is not responding. Check logs with: docker-compose logs backend"
    exit 1
fi

echo ""
echo "🎉 Docker backend is ready!"
echo "📝 Useful commands:"
echo "   View logs: docker-compose logs -f backend"
echo "   Stop: docker-compose down"
echo "   Restart: docker-compose restart backend" 