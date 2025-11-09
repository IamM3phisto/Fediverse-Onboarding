# FastAPI Backend for User Authentication and Interests

## Quick Start

### Option 1: Using the startup script (Recommended)
```bash
cd backend
./start.sh
```

### Option 2: Manual start
```bash
cd backend
uvicorn main:app --reload --port 8001
```

## Setup

1. Install dependencies (preferably in a virtual environment):
```bash
pip install -r requirements.txt
```

2. Start the backend server (see Quick Start above)

3. The API will be available at http://localhost:8001
4. Interactive docs: http://localhost:8001/docs

## How It Works

- **Frontend**: Your React app runs on Vite (typically http://localhost:5173)
- **Backend**: FastAPI runs on http://localhost:8001
- **Proxy**: Vite automatically forwards `/api/*` requests to the backend
- **No CORS**: Since requests go through the same origin, CORS issues are eliminated

## API Endpoints

- `POST /api/register` — Register a new user
  - Body: `{ "username": "user1", "password": "pass" }`
- `POST /api/token` — Login and get JWT token
  - Form: `username`, `password`
- `GET /api/me` — Get current user info (requires Authorization header)
- `POST /api/save-interests` — Save interests for the current user (requires Authorization header)
  - Body: `{ "interests": ["News", "Sports"] }`
- `GET /api/interests` — Get interests for the current user (requires Authorization header)

## Database
- Uses SQLite (`users.db` in the backend folder)

## Troubleshooting

- **Port 8001 in use**: The startup script will automatically kill existing processes
- **Module not found**: Make sure you're in the `backend` directory
- **Dependencies missing**: Run `pip install -r requirements.txt` 