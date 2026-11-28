# UpToSkills Recreation

UpToSkills Recreation is an ongoing recreation and improvement project for the UpToSkills public platform and the Interns OS portal. It includes the public website, authentication and role-aware UI, Interns OS workspace screens, AI assistant interfaces, local grounded RAG support, an optional Node/PostgreSQL backend, and frontend/backend integration tests.

## Project objectives

- Recreate and improve the UpToSkills public platform.
- Maintain the Interns OS portal experience.
- Provide functional dashboards and user-facing workflows.
- Integrate AI assistant experiences through server-side provider configuration.
- Maintain responsive, accessible and secure frontend behavior.

## Existing components

The repository currently contains:

- Public website routes for jobs, internships, job fairs, leagues, arena, events, hackathons, Startupthon, AI interview/assessment/resume tools, corporate and college pages, blog, shorts, RSS, help center, legal pages and certificate verification.
- Authentication and registration UI with protected-route behavior.
- Candidate dashboard and Interns OS workspace pages.
- Two AI assistant interfaces: public and Interns OS.
- A movable assistant widget with drag, keyboard movement, persistence and reset.
- Optional Node HTTP API with authentication, tasks, AI gateway, inquiries, requests and competition endpoints.
- PostgreSQL adapter and schema.
- Local lexical RAG fallback and AI agent orchestration.
- Frontend and backend tests.

## Technology stack

### Frontend
- React 18
- TypeScript
- Vite 6
- Tailwind CSS
- React Router 7

### Backend
- Node.js
- TypeScript via tsx
- Native Node HTTP server

### Database
- PostgreSQL adapter using `pg`
- SQL schema in `server/db/schema.sql`
- Offline fallback when PostgreSQL is unavailable

### AI / LLM
- Server-side provider gateway
- GLM as the configured primary provider
- Optional Gemini, Groq, OpenRouter and Ollama providers
- Provider keys remain server-side

### RAG
- Local lexical RAG engine
- Public and Interns OS RAG services
- Agent orchestration and response quality handling
- Production ingestion, embeddings and indexing are not part of this repository's completed scope

### Authentication
- Bearer-token and HttpOnly-cookie session support
- scrypt password hashing
- Session expiry and logout handling

### Testing and quality
- Vitest
- Frontend and backend tests
- TypeScript type checking
- Dependency audit

### Build and deployment
- Vite production build
- Vercel static SPA configuration
- Optional local full-stack mode

### Development tools
- npm
- tsx
- PostCSS
- Autoprefixer

## Project status

### Implemented
- Frontend routes, components, dashboards and responsive layouts
- Authentication and registration UI
- Movable AI assistants
- Backend application foundation and API endpoints
- PostgreSQL adapter and schema
- AI provider gateway and GLM configuration
- Local RAG fallback
- Tests, type checking and production build

### Implemented but awaiting integration or verification
- Live GLM provider smoke testing
- Live PostgreSQL CRUD verification
- Production deployment smoke testing
- Formal accessibility certification
- Formal security review

### Pending
- Production RAG ingestion and indexing
- Dataset preparation and model training
- Production AI/ML infrastructure

### Not verified
- Live database connectivity
- Live AI provider connectivity
- Live Vercel deployment

## Installation

```powershell
npm install
Copy-Item .env.example .env
```

## Local development

Frontend only:

```powershell
npm run dev
```

Full stack:

```powershell
npm run server
npm run dev
```

Vite proxies `/api` to `http://localhost:5000` in development.

## Verification

```powershell
npm run typecheck
npm run typecheck:server
npm test
npm run build
npm audit
```

Latest verified results:

| Check | Result |
|---|---|
| Frontend TypeScript | PASS, 0 errors |
| Server TypeScript | PASS, 0 errors |
| Tests | PASS, 25 files, 198/198 tests |
| Production build | PASS, 0 errors |
| Dependency audit | PASS, 0 vulnerabilities |

PostgreSQL and GLM live integration were not available during the latest verification.

## Environment configuration

Use `.env.example` as the template. Never commit `.env` or real credentials.

Important rules:
- Do not prefix secrets with `VITE_`.
- Keep provider API keys server-side.
- Configure PostgreSQL through `DATABASE_URL` or individual `PG*` variables.
- Configure GLM through `GLM_API_KEY`, `GLM_MODEL` and `GLM_BASE_URL`.

## Security

- No provider secrets are stored in browser source.
- Authentication uses server-side session handling.
- CORS is allowlist-based.
- Inputs are validated on the server.
- Formal penetration testing and security approval are still pending.

## Documentation

- `docs/Frontend_SRS.md` - frontend requirements
- `docs/FINAL_TL_HANDOVER.md` - frontend handover
- `docs/API_CONTRACT.md` - API contract
- `ENVIRONMENT_SETUP.md` - setup guide
- `TEST_AND_VERIFICATION_REPORT.md` - verification evidence
- `COMPLETION_REPORT.md` - completion summary

## Future work

- Live GLM smoke testing
- Live PostgreSQL verification
- Production deployment verification
- Full route-by-route visual fidelity audit
- Formal accessibility and security review
- Performance benchmarking
- Production RAG and AI/ML integration by the responsible teammates

## Git state

Current branch: `feat/fullstack-foundation-handover`

The latest frontend and application-foundation work has been committed and pushed to the feature branch. It has not been merged to `master` or deployed to production.