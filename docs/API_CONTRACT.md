# API Contract

Base URL: same origin `/api` in development via Vite proxy, or `VITE_API_BASE_URL`.

All requests use `credentials: 'include'`. JSON bodies are required where noted.

## Health

- `GET /api/health` — server and database status.

## Authentication

- `POST /api/auth/register` body `{ name, email, password, role }`
- `POST /api/auth/login` body `{ email, password }`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `POST /api/auth/forgot-password` body `{ email }`
- `POST /api/auth/reset-password` body `{ token, password }`
- `POST /api/auth/verify-email` body `{ token }`
- `PATCH /api/auth/profile` body `{ name, email }`

## Tasks

- `GET /api/tasks`
- `POST /api/tasks/:id/proof` body `{ proofUrl, notes }`

## AI

- `GET /api/ai/status`
- `POST /api/ai/chat` body `{ assistant, messages, evidence }`

## Certificates

- `GET /api/certificates/verify/:token`

## Jobs

- `POST /api/jobs/:jobId/apply` body `{ name, email, note }`

## Inquiries

- `POST /api/support/inquiries` body `{ name, email, message }`
- `POST /api/partners/college-mou` body `{ organization, email, notes }`
- `POST /api/partners/job-requirement` body `{ organization, email, notes }`
- `POST /api/partners/demo` body `{ organization, email, notes }`
- `POST /api/billing/pro-request` body `{ organization, email, notes }`
- `POST /api/interns/suggestions` body `{ category, suggestion }` (authenticated intern)

## Intern requests

- `GET /api/requests` (authenticated intern/admin/team lead)
- `POST /api/requests` body `{ type, subject, details, startDate, endDate }`

## Competitions

- `GET /api/competitions`