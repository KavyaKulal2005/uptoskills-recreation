# Environment Setup

## Prerequisites

- Node.js 18.18+
- npm 9+
- Optional PostgreSQL 14+

## Install

```powershell
git clone <repository-url>
cd uptoskills-recreation
npm install
Copy-Item .env.example .env
```

## Frontend only

```powershell
npm run dev
npm run build
npm run preview
```

## Full stack (recommended for integration)

```powershell
npm run server
npm run dev
```

Vite proxies `/api` to `http://localhost:5000`.

## GLM configuration

Set in `.env`:

```env
GLM_API_KEY=your-server-side-key
GLM_MODEL=glm-4-flash
GLM_BASE_URL=https://open.bigmodel.cn/api/paas/v4
AI_PROVIDER_ORDER=glm,gemini,groq,openrouter,ollama
```

Never use a `VITE_` prefix for secrets.

## Database configuration

```env
DATABASE_URL=postgresql://user:password@host:5432/dbname
```

Or use `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD`.

## Health check

```powershell
curl http://localhost:5000/api/health
```

## Verification commands

```powershell
npm run typecheck
npm run typecheck:server
npm test
npm run test:server
npm run build
npm audit
```