# Replit API Integration Implementation

This directory now contains a robust Express.js server implementation designed for Replit API integration, alongside the existing Stability trading platform.

## implemented Features

### 1. Enhanced Server (`server.js`)
The `server.js` file has been upgraded from a simple Vite wrapper to a full-featured Express application (`ReplitAPIServer`) that includes:
- **Dual Mode**: Serves both the Replit API endpoints (`/api/replit`) and the React frontend (via Vite middleware).
- **Security**: Helmet for headers, CORS configuration.
- **Performance**: Compression and Request logging.

### 2. Authentication (`server/auth.js`)
- **`ReplitAuthService`**: Handles API key validation with caching (5 minutes).
- **Middleware**: Validates `x-replit-api-key` header against `REPLIT_API_KEY` env var and (hypothetically) the Replit API.

### 3. API Client (`server/client.js`)
- **`ReplitAPIClient`**: A resilient client for interacting with Replit's API.
- **Retry Logic**: Implements exponential backoff for 429 (Rate Limit) and network errors.

### 4. Resilience & Performance (`server/middleware.js`)
- **Rate Limiting**: 
  - Global limit: 100 req/min per IP.
  - API Key limit: 1000 req/min.
  - Repl Creation limit: 10 req/5min.
  - Supports Redis (via `REDIS_URL`) with in-memory fallback.
- **Caching**: API responses cached for 5 minutes using `node-cache`.
- **Error Handling**: Centralized error handler for API errors (Rate limits, Auth, Not Found).

## Usage

### Prerequisites
1. Copy `.env.example` to `.env` and set your `REPLIT_API_KEY`.
2. Install dependencies: `npm install` (Already done).

### Running the Server
```bash
# Development (starts Express + Vite middleware)
npm run start:express
```

### API Endpoints
- `GET /health`: Server health status.
- `GET /api/replit/repls/:id`: Get Repl info (Cached).
- `POST /api/replit/repls`: Create a new Repl.

Note: The existing `npm run dev` still runs Vite directly. Use `npm run start:express` to run the enhanced Node.js server.
