# Mastodon Onboarding Project

Modern onboarding experience for the Fediverse. The app combines a React/Vite frontend with a FastAPI backend to guide new users through account creation, OAuth connection, interest curation, and feed personalization using real Mastodon content.

---

## Overview

- **Purpose**: Help publishers onboard audiences to Mastodon by handling sign-up/login, suggesting instances, and curating a personalised starter feed.
- **Tech Stack**: React 18 + Vite, FastAPI, SQLite, Docker.
- **Key Features**: Email/social sign-in simulation, Mastodon OAuth + direct account creation flows, multilingual UI (English/German), interest wizard with live account previews, backend JWT auth and interest persistence.

---

## Contents

1. [System Architecture](#system-architecture)
2. [Frontend](#frontend)
3. [Backend](#backend)
4. [Data & Persistence](#data--persistence)
5. [Local Development](#local-development)
6. [Docker Workflow](#docker-workflow)
7. [Environment Variables](#environment-variables)
8. [API Reference](#api-reference)
9. [Mastodon Integration](#mastodon-integration)
10. [Deployment Notes](#deployment-notes)
11. [Troubleshooting](#troubleshooting)
12. [Project Structure](#project-structure)
13. [Contributing](#contributing)

---

## System Architecture

- **Frontend (http://localhost:5173)**: SPA bootstrapped by Vite. Handles onboarding wizard, Mastodon flows, and interacts with browser storage.
- **Backend (http://localhost:8001)**: FastAPI application providing REST endpoints for registration, login, and interest persistence. Exposes proxy endpoints for Mastodon API access to avoid CORS barriers.
- **Proxy Layer**: Vite dev server forwards `/api/*` to the FastAPI backend during development.
- **Database**: Lightweight SQLite database (file `backend/users.db`) for credentials and saved interests; Docker binds it to a volume for persistence.
- **Static Build**: Production build served from `dist/`.

---

## Frontend

- **Entry**: `src/main.jsx` renders `App.jsx` inside `#root`.
- **State Machine**: `App.jsx` orchestrates screens: `login → interests → details → mastodon setup → success`.
- **Language Toggle**: In-app switch between English and German text resources.
- **Authentication Simulation**:
  - Google via `@react-oauth/google`.
  - Facebook placeholder button.
  - Email register/login stored in `localStorage` for prototype flow, including cached sessions and onboarding flags.
- **Interest Wizard**:
  - `MultiSelect` component collects interests, topics, and detailed preferences.
  - Uses `realMastodonAccounts` and `topicAccounts` data sources for account suggestions.
  - Fetches realistic preview posts from `mastodonFeedService`.
- **Mastodon Setup**:
  - `MastodonSetupChoice` lets users pick OAuth vs direct creation.
  - `MastodonOAuthCreation` walks through instance selection, app registration, code exchange, and token storage.
  - `MastodonAccountCreation` supports direct account creation fallback with username validation and instance health checks.
- **Services**:
  - `mastodonService`: wraps Mastodon REST endpoints for instance discovery, account creation, and metadata.
  - `mastodonFeedService`: fetches live posts via backend proxy; falls back to simulated content with caching and formatting helpers.
  - `mastodonOAuthService`: implements OAuth 2.0 device flow for Mastodon instances (see [Mastodon Integration](#mastodon-integration)).

---

## Backend

- **Framework**: FastAPI application (`backend/main.py`).
- **Authentication**:
  - Password hashing via Passlib (`bcrypt`).
  - JWT issuance using `python-jose`.
  - `/token` endpoint implements OAuth2 password flow.
- **Database**: SQLite tables (`users`, `interests`) initialised on startup.
- **Models**: Pydantic schemas defined in `backend/models.py`.
- **CORS**: Allows localhost origins to support Vite dev server.
- **Startup Script**: `backend/start.sh` handles virtual environment activation and launches Uvicorn with reload.

### Backend Endpoint Summary

| Method | Path | Description | Auth |
| --- | --- | --- | --- |
| GET | `/` | Health check | None |
| GET | `/test` | CORS smoke test | None |
| GET | `/test-json` | Sample JSON payload | None |
| POST | `/test-post` | Sample POST responder | None |
| POST | `/register` | Create new user (username/password) | None |
| POST | `/token` | Obtain JWT (OAuth2 password flow) | Form (`username`, `password`) |
| GET | `/me` | Retrieve current user profile | Bearer token |
| POST | `/save-interests` | Persist interest selections | Bearer token |
| GET | `/interests` | Fetch saved interests | Bearer token |
| GET | `/api/account/{instance}/{username}` | (Proxy) Fetch Mastodon account + posts | None |

> The proxy endpoint is used by the frontend feed service to bypass Mastodon CORS restrictions. Ensure the backend is reachable from the browser for live data.

---

## Data & Persistence

- **SQLite (`backend/users.db`)**:
  - `users`: `id`, `username`, `hashed_password`.
  - `interests`: `username`, `interests` (comma-separated list).
- **Browser Storage** (`localStorage`):
  - `cached_users`, `cached_token`, `cached_user`, `cached_password`.
  - `interests_{email}`, `onboarding_completed_{email}`.
  - `mastodon_auto_setup`, `mastodon_oauth_*` credentials, `mastodon_oauth_session`.
  - Language preference, feedback, and cached Mastodon posts.
- **Cache Strategy**: `mastodonFeedService` caches fetched posts for five minutes to reduce proxy/API traffic.

---

## Local Development

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9
- Python ≥ 3.10
- (Optional) Docker Desktop

### Frontend

```bash
npm install
npm run dev
# Vite serves http://localhost:5173 and proxies /api to http://localhost:8001
```

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
./start.sh      # or uvicorn main:app --reload --port 8001
```

### Useful Commands

- Lint frontend: `npm run lint`
- Build frontend: `npm run build`
- Format (if configured): `npm run format`
- Inspect API docs: `http://localhost:8001/docs`

---

## Docker Workflow

The repo ships with `docker-compose.yml`, `docker-start.sh`, and `docker-stop.sh` for container-based development.

```bash
# Launch backend services
./docker-start.sh

# Stop and clean up
./docker-stop.sh
```

Docker spins up the FastAPI backend with SQLite volume persistence. Run the frontend locally or add a containerised frontend service as needed.

---

## Environment Variables

Create `.env` (frontend) or `.env.local` files to configure optional integrations:

- `VITE_GOOGLE_CLIENT_ID` – Google OAuth Client ID for the login button.
- `VITE_FACEBOOK_APP_ID` – Facebook App ID for the Facebook login button.
- `VITE_BACKEND_URL` – Override backend URL if not using default proxy.
- Backend secrets: set `SECRET_KEY`, `ACCESS_TOKEN_EXPIRE_MINUTES` via environment variables or config management before production use.

---

## API Reference

### Authentication Flow

1. **Register** via `POST /register` with JSON body `{ "username": "...", "password": "..." }`.
2. **Login** via `POST /token` using form data and receive `{ "access_token": "...", "token_type": "bearer" }`.
3. Include header `Authorization: Bearer <token>` on protected endpoints.

### Interest Management

- Save: `POST /save-interests` with body `{ "interests": ["news", "tech"] }`.
- Retrieve: `GET /interests` to obtain saved selections.

### Mastodon Proxy

- `GET /api/account/{instance}/{username}` returns:
  ```json
  {
    "account": { "...": "..." },
    "latestPost": { "...": "..." }
  }
  ```
  Falls back to simulated data if live fetch fails.

Complete schema details are available at `http://localhost:8001/docs`.

---

## Mastodon Integration

Two parallel strategies support a broad range of instances:

- **OAuth Connection** (default):
  - Users select or enter an instance.
  - App registers an OAuth client via `POST /api/v1/apps`.
  - Browser directs users to `{instance}/oauth/authorize`.
  - Authorization code is exchanged for an access token via `POST /oauth/token`.
  - Access token and account metadata stored in `localStorage` (`mastodon_oauth_session`).
  - Implemented in `src/components/MastodonOAuthCreation.jsx` and `src/services/mastodonOAuthService.js`. See `OAUTH_README.md` for full technical walkthrough.

- **Direct Account Creation** (fallback):
  - Generates username from email, validates availability, and attempts account creation on popular instances through `mastodonService.createAccount`.
  - Handles failures gracefully with detailed feedback and alternative paths.

- **Feed Personalisation**:
  - `mastodonFeedService.fetchAccountPosts` uses backend proxy to fetch live data, strips HTML, and synthesises realistic placeholders when live requests fail.
  - Interest and topic selections determine which accounts are fetched (`src/data/realMastodonAccounts.js`).

Security considerations:

- Use HTTPS for production deployments.
- Replace placeholder secrets (`SECRET_KEY`) before shipping.
- Do not store plaintext passwords in production; current implementation is for demonstration.
- Consider server-side storage for OAuth tokens if multi-device access is required.

---

## Deployment Notes

- **Production Build**:
  ```bash
  npm run build
  # deploy dist/ along with backend service
  ```
- **Backend**: Run via Uvicorn/Gunicorn behind a reverse proxy. Configure environment variables for secrets and database path.
- **Docker**:
  ```bash
  docker-compose build
  docker-compose up -d
  ```
- **Scaling**: Stateless frontend can be served via CDN; backend can be scaled horizontally with shared database (migrate to PostgreSQL/MySQL for multi-instance setups).

---

## Troubleshooting

- **Backend Port In Use**:
  ```bash
  lsof -i :8001
  kill <pid>
  ./docker-start.sh
  ```
- **Frontend Cache Issues**:
  ```bash
  npm run dev -- --force
  ```
  or remove `node_modules` and reinstall.
- **Mastodon CORS Errors**: Ensure backend proxy is running and reachable at the configured URL.
- **OAuth Failures**: Verify instance allows OAuth app registration and the redirect URI matches `urn:ietf:wg:oauth:2.0:oob`.

---

## Project Structure

```
.
├── backend/
│   ├── auth.py               # JWT + password hashing helpers
│   ├── main.py               # FastAPI app and Mastodon proxy routes
│   ├── models.py             # Pydantic schemas
│   ├── requirements.txt      # Python dependencies
│   ├── start.sh              # Dev launcher (Uvicorn)
│   └── Dockerfile            # Backend container image
├── src/
│   ├── App.jsx               # App state machine + screen routing
│   ├── components/           # Wizard, login, OAuth, and feed UI
│   ├── data/                 # Mastodon account metadata
│   ├── services/             # Mastodon API/OAuth/feed services
│   ├── App.css, index.css    # Styling
│   └── main.jsx              # React entry point
├── public/                   # Static assets for Vite dev server
├── dist/                     # Production build output
├── docker-compose.yml
├── docker-start.sh / docker-stop.sh
├── OAUTH_README.md           # Detailed OAuth implementation notes
└── README.md                 # Project documentation
```

---

## Contributing

- Fork the repository and create feature branches.
- Maintain English/German content parity when updating copy.
- Follow existing logging patterns (emoji-prefixed console output) for clarity during demos.
- After changes:
  - Run `npm run lint` and frontend build.
  - Run backend via `./start.sh` and exercise key API flows.
- Submit pull requests with a clear description and testing notes.

---

## License

MIT License — see `LICENSE` (or include one) for details. Replace placeholder credentials before publishing.
