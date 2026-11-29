# Blockers and Open Dependencies

## Security, AI, and deployment blockers

| Area | Blocker | Current handling | Evidence needed to unblock |
|---|---|---|---|
| Production AI gateway | `vercel.json` is a static SPA and rewrites all paths to `index.html`; it cannot serve `/api/ai/*`. | The deployed static app uses the local grounded engine. The server gateway is tested locally only. | Explicit approval and choice of serverless function or separate API hosting. |
| Live free-provider verification | No provider credentials are configured; model availability and quotas were not tested. | Status reports configuration and recorded outcomes honestly, not a live probe. | Authorized free-tier keys or a local Ollama instance, plus a controlled health check. |
| Evidence provenance | The API validates evidence shape/URLs but trusts client-supplied excerpts. | Interns OS still requires evidence and is authenticated; citations are rendered from retrieval. | Server-side retrieval or signed evidence tokens. |
| Browser demo auth | `databaseService.ts` still uses a legacy toy hash for browser-only fallback accounts. | Production server authentication uses scrypt; the demo fallback is documented as unsafe for production. | Remove fallback auth or replace it with a secure browser-safe alternative. |
| Multi-instance state | Rate limits, cooldowns, and in-memory sessions are process-local. | Suitable for a single local server process. | Shared session/rate-limit store (for example Redis) before horizontal scaling. |

## Access-dependent blockers

| Area | Blocker | Current handling | Evidence needed to unblock |
|---|---|---|---|
| Authenticated Interns OS | No authorized account or guided walkthrough is available; protected pages are unverified. | Keep all 141 manifest rows `PENDING`; do not attempt access or bypass controls. | Authorized read-only access or an approved walkthrough using synthetic/non-personal data. |
| Staff/admin Interns OS modules | No explicit staff authorization or synthetic walkthrough evidence. | Do not access protected staff routes. | Explicit authorization and a synthetic-data walkthrough. |

## Open evidence work (not blocked)

- All 45 static public routes have desktop screenshots; 8 supplemental desktop routes remain unrendered.
- All static public routes have tablet `768×1024` and mobile `390×844` captures. Twenty-four supplemental rows remain pending for eight unrendered routes.
- Eight of nine dynamic patterns have one sample at each viewport; the personal profile pattern is intentionally unsampled and remains unknown.
- Light-theme, keyboard/focus, form validation, and additional safe interaction states remain unverified.
- `/subscription` is rendered, but plans, entitlements, and checkout behavior are unknown; checkout has not been started.
- `/events` rendered content but recorded three failed requests. `/blog-shorts` rendered a short-video page but recorded one failed request; playback was not initiated. Preserve both caveats.

## Governance and safety

- `C:\UpToSkills-V2` and its governance records remain out of scope and unchanged.
- No external systems, production data, payments, account creation, or form submissions are permitted.

## Tooling note

The Playwright package is available, but its cached Chromium binary is missing. The responsive capture script uses the already installed Chrome executable directly; no browser or dependency was installed.
