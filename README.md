# UpToSkills Recreation — Local Prototype Workspace

**Status:** M0.1 desktop reconciliation is complete. Public responsive evidence is the next milestone. No application implementation has started.  
**Created:** 21 November 2026  
**Scope:** Local, read-only recreation prototype using public evidence and synthetic data.

## What this workspace is

This workspace holds the evidence and planning artifacts for recreating:

1. The UpToSkills public website.
2. The UpToSkills Interns OS, limited to routes and features the intern can legitimately access.
3. Two separate AI/RAG assistants, added later.

## What this workspace is not

- It is not a company deployment.
- It is not an authorization to access private data, bypass authentication, or use production credentials.
- It is not a claim that Gate 0 or Gate 1 has passed.
- It is not a place for real intern records, PII, or confidential company data.

## Boundary with governance documentation

The governance and audit documents remain in:

`C:\UpToSkills-V2`

Those files are **read-only** for this project. They include the audit, reports 01–07, and the Gate 0 reconciliation package. Do not edit, move, or overwrite them.

## Workspace map

```text
uptoskills-recreation/
├── README.md
├── docs/
│   └── m0/
│       ├── 00-M0-SUMMARY.md
│       ├── 01-public-route-inventory.md
│       ├── 02-internops-route-inventory.md
│       ├── 03-internops-feature-inventory.md
│       ├── 04-design-token-evidence-template.md
│       ├── 05-asset-inventory-template.md
│       ├── 06-unknown-deviation-register.md
│       ├── 07-capture-procedure.md
│       ├── manifests/
│       └── templates/
├── reference/
│   ├── public/
│   │   ├── _evidence/          Public sitemap, robots, manifest snapshots
│   │   ├── _manifest/          Capture manifests
│   │   ├── _dynamic/           Dynamic route-pattern placeholders
│   │   └── <route>/<viewport>/ Screenshot/DOM/style capture folders
│   └── internops/
│       ├── _manifest/
│       └── <route>/<viewport>/
└── assets/
    └── inventory/
```

## Evidence rules

1. **Observed** means directly seen in a rendered page, response, or public artifact.
2. **Published** means listed in a sitemap or robots policy, not that the page works.
3. **Client artifact** means a route string or chunk name in a public bundle. It does not prove access or backend support.
4. **UNKNOWN** means the evidence does not establish the fact. Do not replace it with a plausible guess.
5. **Synthetic data only** for future prototype records.
6. **Public inspection is read-only.** No forms, payments, uploads, messages, or AI prompts that create records.
7. **No authenticated Interns OS access** is claimed unless the user provides authorized evidence.

## M0 reading order

1. `docs/m0/00-M0-SUMMARY.md`
2. `docs/m0/01-public-route-inventory.md`
3. `docs/m0/02-internops-route-inventory.md`
4. `docs/m0/06-unknown-deviation-register.md`
5. `docs/m0/07-capture-procedure.md`

## Current evidence checkpoint

All 45 static public routes, `/login`, `/register`, and eight public dynamic patterns have desktop, tablet (`768×1024`), and mobile (`390×844`) captures. See `docs/progress/NEXT-ACTIONS.md` for the responsive design-system extraction task and remaining access-limited routes.
