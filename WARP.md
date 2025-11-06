# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Key CLI Commands

### Install & Dev Server
- Install dependencies:
  - `npm install`
- Start Vite dev server (React frontend + Cloudflare Worker via vite-plugin-cloudflare):
  - `npm run dev`
  - Dev server runs on port `5173` (see `vite.config.ts`) and is exposed on LAN.
- Optional HTTPS for secure-context testing (requires mkcert and local certs, see `README.md`):
  - `HTTPS=true npm run dev -- --host`

### Build, Lint, Typecheck, Deploy
- Frontend + worker production build (with lenient error handling):
  - `npm run build` (runs `vite build --mode production || true`)
- End-to-end typecheck + build + worker dry-run (stricter, may fail on TS issues):
  - `npm run check` (runs `tsc && vite build && wrangler deploy --dry-run`)
- Cloudflare Worker dry-run only (no front-end build):
  - `npm run build:worker` (runs `wrangler deploy --dry-run --minify`)
- Lint the repo:
  - `npm run lint` (ESLint over the whole project)
- Local Worker dev with backend-only preview:
  - `npm run preview` (runs `wrangler dev --port 5173`)
- Local Worker dev with full app (preferred for backend debugging):
  - `npm run start` (runs `wrangler dev --port 5173 --local`)
  - `npm run start:prod` for simulating production env locally.
- Deploy to Cloudflare Workers:
  - `npm run deploy` (alias for `wrangler deploy`)

### Backend Utilities & API Testing
- Initialize local D1 database schema:
  - `npx wrangler d1 migrations apply <DB_ID>` (see `DEPLOYMENT.md` for the concrete ID and checklist).
- Run API test scripts against local worker (useful regression harness):
  - `node scripts/test-api.ts`
  - `node scripts/test-api-comprehensive.ts`
  - `node scripts/final-api-test-fixed.ts`
- Populate local D1 with seed data for realistic admin/client scenarios:
  - `node scripts/init-local-db.ts`
  - `node scripts/populate-test-data.ts`

### Environment & Auth for Local Testing
- Default admin account is auto-provisioned by the worker on first successful login:
  - Email: `admin@stability.com`
  - Password: `admin@2024!`
- Example client account used in docs and tests:
  - Email: `client@example.com`
  - Password: `client123`
- For production deployment, required secrets (see `DEPLOYMENT.md`):
  - `npx wrangler secret put MOCHA_USERS_SERVICE_API_URL`
  - `npx wrangler secret put MOCHA_USERS_SERVICE_API_KEY`
  - `npx wrangler secret put STABILITY_TREUHAND_API_URL`
  - `npx wrangler secret put STABILITY_TREUHAND_API_KEY`
  - `npx wrangler secret put SERPAPI_KEY`
  - `npx wrangler secret put TWELVE_DATA_API_KEY`
  - `npx wrangler secret put ADMIN_EMAIL`
  - `npx wrangler secret put ADMIN_PASSWORD`

## High-Level Architecture

### Overall Layout
- Monorepo-style TypeScript project running on **Vite** + **React** for the frontend and **Cloudflare Workers (Hono)** for the backend.
- Source layout:
  - Frontend app: `src/react-app/**`
  - Worker / API: `src/worker/**`
  - Shared types: `src/shared/types.ts`
  - Local and integration test scripts: `scripts/*.ts`
- The Vite config (`vite.config.ts`) wires React and the Cloudflare worker via `@cloudflare/vite-plugin`, so both frontend and worker build from a single toolchain.

### Frontend (React App)

**Entry & Shell**
- Entry point: `src/react-app/main.tsx` mounts the app, wraps it in:
  - `ErrorBoundary` – global UI error boundary.
  - `DevAdminProvider` – development-only convenience layer that exposes flags like `isDevAdmin` but does **not** bypass real auth/roles.
  - `App` – main router tree.
- Global CSS and Tailwind utilities live in `src/react-app/index.css`.

**Routing & Layout**
- Router definition: `src/react-app/App.tsx` (React Router v7 using `BrowserRouter`).
  - Public routes: `/login`, `/admin/login`, `/register`, `/register/client`, `/auth/callback`, `/forgot-password`, `/reset-password/:token`.
  - Client-protected routes (wrapped in `ProtectedRoute`): `/`, `/portfolio`, `/markets`, `/trading`, `/stocks`, `/crypto`, `/forex`, `/commodities`, `/ipo-market`, `/digital-assets`, `/investor-portal`, `/research`, `/screener`, `/kyc`, `/companies`, `/stability-integration`, etc.
  - Role-gated routes (via `ProtectedRoute roles=[...]`): `/leads`, `/code-analysis`, `/admin/clients/import`, `/test-admin`, `/settings`, `/support`, `/contact`.
  - Admin portal: `/admin` is wrapped in `ProtectedAdminRoute` and hosts the tabbed admin dashboard.
- Layout & Navigation:
  - `src/react-app/components/Layout.tsx` – main authenticated shell (sidebar, header, content area).
  - `Sidebar.tsx` – navigation that reflects role-based access (admin vs. client/support), fed by `/api/auth/me` + stored auth state.
  - `LanguageProvider` / `LanguageSelector` – i18n-lite overlay used by most pages, wired in `App.tsx`.

**Auth & Role-Based Access Control (Frontend)**
- **Auth flow**:
  - Login page: `src/react-app/pages/Login.tsx` calls `POST /api/auth/login` with email/password and optional TOTP code.
    - Validates inputs, handles "Remember me", and redirects users based on role (admin → `/admin`, others → `/portfolio`).
    - Handles 2FA challenges (see below) via `TwoFactorVerification`.
  - Client registration: `ClientRegister.tsx` posts to `POST /api/auth/register` (local auth backed by D1 schema).
- **ProtectedRoute**: `src/react-app/components/ProtectedRoute.tsx`
  - First checks `localStorage` (`auth_user` + `auth_token` with `expires_at`) to avoid unnecessary round-trips.
  - Falls back to `/api/auth/me` (with cookies) to validate session.
  - If unauthenticated, performs `window.location.replace('/login')` and renders a loading screen while redirecting.
  - Supports role constraints via `roles?: ('client'|'admin'|'support')[]` and shows a rich "Access Denied" screen if role is insufficient.
- **ProtectedAdminRoute**: `src/react-app/components/ProtectedAdminRoute.tsx`
  - Similar pattern to `ProtectedRoute` but specifically enforces `role === 'admin'`.
  - Uses `useDevAdmin` from `DevAdminProvider` only as a flag (no role spoofing in production) and shows a dedicated admin access denied view with entry points to `/admin/login` and `/`.

**Admin Dashboard Composition**
- Main admin page: `src/react-app/pages/Admin.tsx`.
  - Fetches:
    - `/api/admin/users` – user & KYC summary.
    - `/api/admin/system-stats` – aggregate metrics (total users, assets, transactions, leads, etc.).
  - Renders a **tabbed workspace** with many management sub-features, each delegating to a dedicated component under `src/react-app/components/`:
    - Enhanced overview: `EnhancedAdminDashboard` (analytics cards, KPIs).
    - Client operations: `ClientManagement`, `ClientAssetManagement`, `InvestorManagement`, `InvestmentManagement`, `TransactionsManagement`, `DepositManagement`.
    - Market instruments: `CompanyManagement`, `StockManagement`, `ForexManagement`, `IPOManagement`, `CommoditiesManagement`, `CryptoFundingManagement`, `DigitalAssetsManagement`, `AssetMarketplace` (admin variant).
    - Compliance & ops: `KYCManagement`, `ComplianceManagement`, `LeadsManagement`, `SystemAnalytics`, `PricingManagement`.
  - Uses shared UI foundations described in `IMPROVEMENTS_GUIDE.md`:
    - Skeleton loading (`LoadingSkeleton`), toasts (`Toast` + `useToast`), confirmation dialogs (`ConfirmDialog`), `EmptyState`, `Pagination`, `ViewDetailsModal`, and export helpers (`ExportButton` + `dataExport.ts`).

**Hooks, Utilities & Data Layer**
- Hooks under `src/react-app/hooks/` encapsulate common asynchronous workflows and business logic:
  - `useStocks`, `useDigitalAssets`, `useMarketData`, `useTwelveData` – instrument/market data fetching & caching.
  - `useLeads`, `useStabilityIntegration`, `useStabilityTreuhand`, `useCompanies`, `useInvestor` – domain-specific data access.
  - `useSearch` – debounced search behavior across tables.
  - `useToast`, `useNotification` – UI feedback primitives.
  - `useMochaAuth` / `useAuth` – previously external Mocha auth wrapper, now layered over local auth endpoints.
- Utility modules in `src/react-app/utils/`:
  - `dataExport.ts`, `pagination.ts`, `filters.ts`, `debounce.ts` – generic data helpers implementation used across admin tables.
  - `performanceManager.ts`, `audioManager.ts`, `webSocketManager.ts` – stabilizing browser environment & performance.
  - `protonPassIntegration.ts` – optional integration with Proton Pass for secrets/passwords.
  - Small HTML harnesses (`protonPassTest.html`, `testFixedCode*.html`) for manual testing of various features.
- `src/react-app/lib/api.ts` – central HTTP client helpers (wrapping `fetch` with consistent base URL, error handling, etc.).
- `src/react-app/lib/debug.ts` – debug manager initialized in both `main.tsx` and `App.tsx` to standardize logging and clean-up.

### Backend (Cloudflare Worker + Hono)

**Worker Entry & Middleware**
- Main worker entry: `src/worker/index.ts`.
  - Creates a `Hono<{ Bindings: Bindings }>` app with bindings:
    - `DB` (D1 database), external API URLs and keys, and optional `ADMIN_EMAIL`/`ADMIN_PASSWORD` overrides.
  - **Environment detection** via request host (`localhost`, `127.0.0.1`, `192.168.*`, `:5000`, `:5173` → `development`, else `production`).
  - **CORS**: global `cors` middleware with different behavior per environment:
    - Dev: allows `http://localhost:5173`, `:3000`, `:5174`.
    - Prod: auto-allows the worker’s own host (`https://host` & `http://host`), with placeholders for real domains in `DEPLOYMENT.md`.
  - **Rate limiting**: in-memory Map keyed by IP (`cf-connecting-ip` or `x-forwarded-for`) with 500 req/min per client, cleaned every 5 minutes; disabled entirely in development.
  - **Request logging**: adds `requestId` to context and logs request/response timing in non-production.
  - **Global error handling**: `app.onError` emits sanitized messages in production and detailed messages in development.
  - **404 handler**: returns JSON with `{ error, path, method }` rather than generic HTML.

**Authentication & Sessions (Backend)**
- Local auth implementation is split between `src/worker/index.ts` and `src/worker/api/auth.ts`:
  - Core user/session tables and helpers (`ensureAuthTables`, `hashPassword`, `createSession`, `getUserBySession`) live in the worker entry.
  - Session cookie name: `session_token`, set with environment-sensitive `SameSite` and `secure` flags (see `getSecureCookieSettings`).
  - User storage: `user_accounts` and `sessions` tables created/ensured at runtime in `ensureAuthTables`.
- Core endpoints in `src/worker/index.ts`:
  - `POST /api/auth/register` – creates a local client user, profile (`user_profiles`), and `client_balances` row.
  - `POST /api/auth/login` – authenticates by email/password, supports 2FA (TOTP + backup codes) when enabled, creates `sessions` entry, and sets the cookie.
    - Auto-provisions a default admin account `admin@stability.com` / `admin@2024!` if no admin exists and that credential pair is used.
  - `GET /api/auth/me` – returns the trimmed user object derived from `sessions` + `user_accounts`.
  - `GET /api/auth/logout` – clears the session in DB and deletes the cookie.
- Advanced auth endpoints in `src/worker/api/auth.ts`:
  - Password reset flow: `POST /api/auth/forgot-password`, `GET /api/auth/verify-reset-token/:token`, `POST /api/auth/reset-password` using `password_reset_tokens` table.
  - 2FA lifecycle: `POST /api/auth/2fa/setup`, `POST /api/auth/2fa/verify-setup`, `POST /api/auth/2fa/disable`, plus 2FA-aware login handling (via fields on `user_accounts` and `speakeasy` for TOTP).
  - Uses `qr.js` to return QR-code SVG data for authenticator app onboarding and generates 10 backup codes per user.

**Admin Authorization Middleware**
- `adminMiddleware` in `src/worker/index.ts`:
  - In development, bypasses checks (for ease of testing admin screens).
  - In production, enforces existence of a valid session, fetches the user from `sessions` + `user_accounts`, and ensures `role === 'admin'`.
  - Used explicitly around sensitive endpoints (e.g., `/api/leads` in production) and should be the default for any new privileged routes.

**REST API Surface & Modules**
- Route mounting in `src/worker/index.ts` groups handlers by domain:
  - `/api/user` – user profile and account utilities (local, non-Mocha implementation).
  - `/api/commodities`, `/api/forex`, `/api/stocks`, `/api/stock-holders`, `/api/trading` – market instruments and trading hooks.
  - `/api/admin` – admin router aggregating system stats, KYC flows, and other operational endpoints.
  - `/api/admin/assign-assets` – assigns instruments/portfolios to clients.
  - `/api/deposits` – deposits CRUD and workflows (see below).
  - `/api/market` – consolidated market overview/analytics.
  - `/api/crypto` – crypto assets / funding support.
  - `/api/cryptapi` – CryptAPI-backed payment operations.
  - `/api/stability` – Stability Treuhand integration layer.
  - `/api/email-notifications` – email notification stubs and integration points.
  - `/api/attribution` – attribution and analytics reporting.
  - Legacy/compat endpoints for clients/legacy flows: `/client`, `/api/auth` (auth-client + extended auth APIs).
- Leads pipeline: `/api/leads` (GET/POST/PUT/PATCH) implemented directly in `src/worker/index.ts` with:
  - Dev-mode auth bypass to unblock local UI (`isDev` URL detection).
  - Full admin enforcement in production via `adminMiddleware`.
  - Strongly validated payloads and structured error responses, backing the `LeadsManagement` admin tab.

**Deposits & Balances**
- Domain-specific deposit logic in `src/worker/api/deposits.ts`:
  - `POST /api/deposits/` – creates a `client_deposits` record using Zod validation. Currently uses a mock `user123` ID when auth is not yet wired through; new work should replace this with session-derived IDs.
  - `GET /api/deposits/admin/client-deposits` – admin overview, joining `client_deposits` with `user_profiles` and `client_balances` for richer grid data.
  - `PATCH /api/deposits/admin/client-deposits/:id/process` – approves or rejects deposits and, on approval, adjusts `client_balances` (creating the row if missing).
  - `GET /api/deposits/client-deposits` and `/client-deposits/:userId` – client and admin views of deposit history.
  - `GET /api/deposits/client-balance` – returns a consolidated balance snapshot (cash, available, portfolio value, total equity, currency).

**Health & Miscellaneous Endpoints**
- `GET /` – simple JSON health response for deployment testing.
- `GET /api/health` – environment-aware health status (development vs production).
- `GET /download/application-backup.zip` – Cloudflare-compatible HTML page describing how to obtain or regenerate an application backup; in development, displays a pseudo-download link and path (`/app/application-backup.zip`).

### Data & Persistence
- Primary data store: Cloudflare **D1** (SQLite) with ~34 tables spanning:
  - Auth: `user_accounts`, `sessions`, `password_reset_tokens`.
  - Profiles & CRM: `user_profiles`, `leads`, `client_balances`, `client_positions`, `client_trades`, `client_deposits`.
  - Markets & trading: `stocks`, `forex_pairs`, `commodities`, `crypto_assets`, `crypto_funding`, `ipo_stocks`, etc.
  - Digital assets: `digital_assets`, `investor_profiles`, `asset_holdings`, `fundraising_campaigns`, `asset_transactions`.
  - Compliance: `kyc_documents`, `kyc_verifications`, `compliance_records`, `admin_actions`, `system_settings`, `pricing_plans`, `client_analytics`.
- Migrations and production deployment:
  - All D1 schema changes are handled by Wrangler migrations (see `DEPLOYMENT.md` for production DB ID and commands).
  - Make sure to keep local and remote DBs in sync by running `wrangler d1 migrations apply` against appropriate environments.

## When Extending or Debugging

- **Prefer using existing hooks & utilities** instead of re-implementing API calls or table behavior (search, filtering, pagination, export). They are designed to be shared across the 20+ admin screens (see `IMPROVEMENTS_GUIDE.md`).
- **Honor the local vs production behavior** baked into `getEnvironment` in the worker:
  - Do not hard-code `localhost` checks elsewhere; consume environment-aware helpers (or replicate the same pattern) if you need environment branches.
- **Preserve auth boundaries**:
  - Production-only routes handling sensitive data should always be wrapped with `adminMiddleware` and return well-structured JSON errors.
  - Frontend pages that require admin or support roles should use `ProtectedRoute`/`ProtectedAdminRoute` rather than ad-hoc role checks.
- **Use the documented test accounts and scripts** when validating flows:
  - Follow `TEST_REPORT.md`, `TEST_ROLE_ACCESS.md`, and `AUTHENTICATION_FEATURES.md` for end-to-end scenarios of login, 2FA, password reset, and role-based navigation.
