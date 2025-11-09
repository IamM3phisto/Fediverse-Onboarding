#!/bin/bash

echo "🚀 Starting FastAPI Backend..."

# Check if Python is available
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 not found. Please install Python 3.7+"
    exit 1
fi

# Check if we're in the right directory
if [ ! -f "main.py" ]; then
    echo "❌ main.py not found. Please run this script from the backend directory."
    echo "   Current directory: $(pwd)"
    exit 1
fi

# Check if dependencies are installed
if ! python3 -c "import fastapi" &> /dev/null; then
    echo "⚠️  FastAPI not found. Installing dependencies..."
    pip install -r requirements.txt
fi

# Check if port 8001 is available
if lsof -Pi :8001 -sTCP:LISTEN -t >/dev/null ; then
    echo "⚠️  Port 8001 is already in use. Stopping existing process..."
    lsof -ti:8001 | xargs kill -9
    sleep 2
fi

echo "✅ Starting backend on http://localhost:8001"
echo "📖 API docs will be available at http://localhost:8001/docs"
echo "🔄 Press Ctrl+C to stop the server"
echo ""

# Start the server
python3 -m uvicorn main:app --reload --host 0.0.0.0 --port 8001 