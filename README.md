# UpToSkills Recreation — Frontend Handover

- **Status:** Frontend production-readiness transformation complete for TL integration. The backend is TL-owned and is not part of the frontend-only scope. Production deployment is pending backend API hosting and live backend smoke testing.
- **Project:** `uptoskills-recreation`
- **Frontend stack:** React 18 + TypeScript + Vite 6 + Tailwind CSS + React Router 7
- **Document date:** 28 November 2026
- **Frontend SRS:** [`docs/Frontend_SRS.md`](docs/Frontend_SRS.md)
- **Final TL Handover:** [`docs/FINAL_TL_HANDOVER.md`](docs/FINAL_TL_HANDOVER.md)

## What this project is

A single-page recreation of the UpToSkills career platform, including:

1. The public website: jobs and internships, job fairs, Skill Leagues, Coding Arena, events and hackathons, Startupthon, AI interview/assessment/resume simulators, corporate and college pages, blog and shorts, RSS, help center, legal pages, and certificate verification.
2. Authentication and role-aware UI: login, registration, password recovery screens, candidate dashboard, and UX-only protected routes.
3. The Interns OS workspace: dashboard, tasks and proof submission, attendance and leave requests, ratings, certificates, team, notices, profile, meetings, requests, notifications, social, knowledge, discussions, suggestions, news, interview, opportunities, and staff-restricted UI shells.
4. Two isolated AI assistant interfaces (public and Interns OS) with a local lexical RAG fallback, plus an admin knowledge-base screen.

The frontend owns the complete browser-side UI/UX and the API integration layer. It does **not** own backend business logic, PostgreSQL, server-side authentication/authorization, AI model hosting, provider credentials, vector databases, or production RAG ingestion.

## Verification status

Final verification on 28 November 2026:

| Check | Command | Result |
|---|---|---|
| Strict TypeScript + unused check | `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` | **PASS** (0 errors) |
| Automated tests | `npm test` | **PASS** (22 files, 174/174 tests) |
| Frontend production build | `npm run build` | **PASS** (0 errors) |
| Combined verify | `npm run verify` | **PASS** (0 errors) |
| Browser verification | Live Chromium against built `dist/` (`vite preview`) | **PASS** (0 console errors; verified Light/Dark toggle, AI Assistant grounded answer & copy, production `/login` demo block & error alert, `/forgot-password` & `/verify` honest API unavailability, `/dashboard` redirect to `/login`) |
| Dependency audit | `npm audit` / `npm audit --omit=dev` | **PASS — 0 vulnerabilities** (`react-router-dom` `^7.18.7`, `vitest` `^5.1.2`) |

Exact commands, outputs, browser evidence, and limitations are recorded in [`docs/FRONTEND_VERIFICATION_REPORT.md`](docs/FRONTEND_VERIFICATION_REPORT.md). The frontend SRS is [`docs/Frontend_SRS.md`](docs/Frontend_SRS.md). Backend separation and exclusions are recorded in [`docs/FRONTEND_CLEANUP_REPORT.md`](docs/FRONTEND_CLEANUP_REPORT.md).

## Quick start (frontend only)

```powershell
npm install
npm run dev        # http://localhost:3000
```

Build and preview the static SPA:

```powershell
npm run build      # frontend typecheck + Vite build
npm run preview    # serve dist/ locally
```

Useful scripts:

| Script | Purpose |
|---|---|
| `npm run dev` | Vite development server on port 3000 |
| `npm run build` | Frontend-only TypeScript check + production build |
| `npm run build:full` | Frontend build plus server TypeScript check (complete repo only) |
| `npm run typecheck` | Frontend TypeScript check |
| `npm run typecheck:server` | Server TypeScript check (complete repo only) |
| `npm test` | Vitest suite |
| `npm run verify` | Typecheck + tests + frontend build |
| `npm run verify:full` | Server typecheck + tests + full build |

Node.js **18.18 or newer** is required.

## Optional full-stack local mode

The complete repository contains an optional Node API in `server/` and a PostgreSQL adapter. It is **not** part of the frontend submission package and is not deployed by `vercel.json`.

```powershell
Copy-Item .env.example .env   # optional; local zero-config mode works without it
npm run server                # API on http://localhost:5000
npm run dev                   # SPA on http://localhost:3000
```

Vite proxies `/api` to `http://localhost:5000` in development. With no AI provider configured, `/api/ai/status` reports the local grounded engine and the assistants answer locally. Never commit `.env` or provider keys. No secret may use a `VITE_` prefix because Vite exposes those values to the browser.

## Frontend structure

```text
src/
├── App.tsx                 127 route declarations, lazy loading, route title sync
├── main.tsx                React root + AppErrorBoundary
├── components/
│   ├── common/             Modal, SkipLink, BrandLogo, Button, ProtectedRoute, error boundary
│   ├── public/             Public header/footer, job cards, simulators, assistant widget
│   ├── interns-os/         Interns OS layout, header, sidebar, proof modal, assistant
│   └── ai/                 Public AI assistant
├── context/                Theme context
├── data/                   Synthetic catalog and RAG source data
├── hooks/                  Page-title hook
├── pages/
│   ├── public/             Public, auth, dashboard, and simulator pages
│   ├── interns-os/         Interns OS pages
│   └── admin/              Admin knowledge-base page
├── services/               API adapter, auth routing, local database, RAG engine, AI gateway adapter
├── test/                   Frontend and integration tests
├── tokens/                 Design tokens
├── types/                  Shared TypeScript types
└── utils/                  Page titles and helpers
public/
└── brand/uptoskills-logo.png
```

## Backend contract and dependencies

The frontend calls these endpoints when an API is available:

| Endpoint | Caller | Purpose |
|---|---|---|
| `GET /api/health` | `apiClient` | Health probe (`cache: 'no-store'`) |
| `POST /api/auth/register` | `apiClient` | Registration |
| `POST /api/auth/login` | `apiClient` | Login |
| `POST /api/auth/logout` | `apiClient` | Logout |
| `GET /api/tasks` | `apiClient` | Current user's tasks |
| `POST /api/tasks/:id/proof` | `apiClient` | Task proof submission |
| `GET /api/ai/status` | `aiProvider` | Provider status, fetched lazily when an assistant opens |
| `POST /api/ai/chat` | `aiProvider` | Chat completion with optional evidence |

All API calls send `credentials: 'include'`. The frontend preserves genuine backend JSON errors on auth endpoints and falls back to the local demo store and local RAG engine only when the API is unreachable or absent.

Required backend decisions still owned by the TL:

1. API hosting (Vercel serverless functions or a separate Node service).
2. Auth token strategy (HttpOnly/Secure/SameSite cookies plus CSRF, or the current bearer-token flow).
3. Server-side authorization/RBAC enforcement.
4. Production RAG retrieval, evidence signing, and PDF ingestion.
5. Official approved knowledge corpus and provider/model policy.
6. Target WCAG/browser matrix and any required automated accessibility certification.

If the API is hosted on a different origin, update `connect-src` in `vercel.json`; the current CSP allows only `'self'` and `https://api.duckduckgo.com`.

## Deployment

`vercel.json` configures a static SPA deployment:

- `/api/(.*)` returns a real **404** instead of the SPA shell.
- Unknown frontend paths fall back to `/index.html`.
- Static assets under `/assets/*` are cached immutably.
- Security headers include CSP, HSTS, Referrer-Policy, Permissions-Policy, `X-Content-Type-Options: nosniff`, and `X-Frame-Options: DENY`.
- The CSP uses `script-src 'self'`; Vite's module-preload polyfill is disabled so `dist/index.html` contains no inline script.

Deployment has **not** been performed or verified on Vercel. The static build is ready for review; the API requires a separate hosting decision.

## Security notes

- No provider secrets or direct provider endpoints are present in browser source.
- No `dangerouslySetInnerHTML`, `eval()`, or `innerHTML` usage exists in `src/`.
- Post-login redirects reject protocol-relative URLs, backslashes, control characters, and malformed fragments.
- External new-tab links use `rel="noopener noreferrer"`.
- The shared modal traps focus, closes on Escape, and restores focus.
- A keyboard skip link targets the page `main` landmark.
- A top-level error boundary prevents blank-page render failures.
- Frontend route guards are UX boundaries (`ProtectedRoute` with `useAuthSession` + explicit 403 unauthorized view). The backend must enforce authoritative authorization.
- In production builds (`vite build`), demo login/registration fallback is strictly disabled, `uptoskills_db_active_session` and credential keys are never written to `localStorage`/`sessionStorage` (purged on init), and sessions rely on in-memory state + `credentials: 'include'` `/api/auth/me` hydration (ready for backend `HttpOnly; Secure; SameSite` cookies).

## Documentation map

| Document | Purpose |
|---|---|
| [`docs/Frontend_SRS.md`](docs/Frontend_SRS.md) | Final frontend SRS (v2.1), route/module inventory, requirements, traceability, and limitations |
| [`docs/FRONTEND_CLEANUP_REPORT.md`](docs/FRONTEND_CLEANUP_REPORT.md) | Backend separation, files excluded from the frontend submission, and cleanup decisions |
| [`docs/FRONTEND_VERIFICATION_REPORT.md`](docs/FRONTEND_VERIFICATION_REPORT.md) | Exact commands, test/build results, browser evidence, audit results, and residual risks |
| `docs/progress/` | Historical implementation and hardening logs (backend and frontend) |
| `docs/m0/` | Historical discovery evidence; route counts and corpus sizes have drifted from current code |

Current code is authoritative. Older M0 documents cite 73 routes and different RAG corpus sizes; `src/App.tsx` currently declares **127 routes** and the built-in corpus contains **25 documents** (10 public + 7 Interns OS + 8 master).

## Submission package

A frontend-only submission archive is prepared separately from this complete repository. It excludes:

- `server/**` and `tsconfig.server.json`
- Backend-dependent tests that import or read `server/`
- `.env.example` and backend environment configuration
- `reference/`, `assets/`, `work/`, `tools/`, `dist/`, `node_modules/`, and `.git/`
- Historical/backend progress evidence not required for frontend handover

The complete repository, including the backend and Git history, remains intact in the handover backup. See the cleanup report for the exact manifest and rationale.

## Git and backup state

- Branch: `master` (local production-readiness changes ready to commit; not pushed without explicit TL destination confirmation).
- Complete backup: `C:\Users\SAMSUNG USER\AppData\Local\Temp\opencode\uptoskills-recreation-backup-20261128-132600` (includes `.git`, `src`, and `server`).
- Backup pointer: `C:\Users\SAMSUNG USER\AppData\Local\Temp\opencode\uptoskills-last-backup.txt`.

Do not overwrite the backup. Do not force-push or delete branches. Push only to an explicitly confirmed TL destination repository.

## What this workspace is not

- It is not a company production deployment.
- It is not an authorization to access private data, bypass authentication, or use production credentials.
- It is not a claim that the backend, live AI provider, or production RAG is complete.
- It is not a place for real intern records, PII, or confidential company data.
- It is not a WCAG-certified or penetration-tested release.
