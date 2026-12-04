# Tera rebranding changes (2026-12 pass)

Display-only rebrand completion. Internal contracts, database schema, migrations,
routes, and business logic are unchanged. This document lists the significant
modifications in this pass; the earlier pass is recorded in
[`tera-rebrand.md`](tera-rebrand.md).

## Central branding configuration

| File | Change | Reason |
| --- | --- | --- |
| `front/src/app/shared/branding.ts` (new) | Exports `TERA_BRANDING` (product name, display name, repository, issues, discussions, docs base) and `teraDocUrl()` | Single source for active Tera branding and links instead of scattered literals |

## Frontend

| File | Original | Replacement | Reason |
| --- | --- | --- | --- |
| `front/src/index.html` | `https://satisfecho.de/` canonical/OG URL/image | Origin-relative `/`, `/og-image.png` | Do not advertise the upstream domain; no fabricated Tera domain |
| `front/src/app/services/seo.service.ts` | SSR fallback `https://satisfecho.de` | `runtimeOrigin()` and relative fallback | Correct metadata without inventing a production URL |
| `front/public/robots.txt` | "Satisfecho public site — https://satisfecho.de"; sitemap on upstream domain | Tera comment; `https://your-domain.tld/sitemap.xml` + configure note | Deployment placeholder instead of upstream domain |
| `front/public/sitemap.xml` | 38 URLs under `https://satisfecho.de` | Same routes under `https://your-domain.tld` + XML note | Keep routes/indexing behavior; remove upstream canonical |
| `about-page`, `dashboard`, `pricing`, `provider-login`, `provider-register`, `landing-site-footer` | `https://github.com/satisfecho/pos...` links | `TERA_BRANDING.repoUrl`, `issuesUrl`, `discussionsUrl` | Operational GitHub targets now point at Tera |
| `auth/login.component.ts` | `mailto:support@satisfecho.de` for "Contact us" | Tera issues URL (`TERA_BRANDING.issuesUrl`) | Remove upstream support identity from the login screen |
| `settings/loyalty-settings.component.ts`, `settings/print-settings.component.ts` | Docs links to `satisfecho/pos/blob/master/...` | `teraDocUrl()` to `Aaditya022/Tera/blob/main/...` | Docs host is the Tera repository |
| `orders/orders.component.ts` | Invoice OSS line linked to `github.com/satisfecho/pos`; "Satisfecho Delivery" comments | `TERA_BRANDING.repoUrl`; "Tera Delivery" comments | AGPL source link must point at the running codebase |
| `settings/promo-settings.component.ts` | Option label `satisfecho_delivery` | Label `Tera Delivery` (value unchanged) | Display branding; persisted channel value preserved |
| `users/users.component.ts` | Comment named Satisfecho support | Comment marks it as the legacy upstream support account | Phase 1 documentation only; superseded by the configurable support workflow in Phase 2 |
| `app.routes.ts` | Comment "Satisfecho marketing" | "Tera marketing" | Comment-only correction |

The production Angular build was executed after these changes (see the test
report). No translations, routes, guards, forms, bindings, or API calls were
removed or renamed.

## Backend (FastAPI)

| File | Original | Replacement | Reason |
| --- | --- | --- | --- |
| `back/app/main.py` | "Satisfecho Delivery" in docstrings, OpenAPI descriptions, and validation detail text | "Tera Delivery" | User/operator-visible copy |
| `back/app/delivery_order_service.py`, `cleanup_unpaid_public_delivery.py`, `models.py`, `seeds/*` | "Satisfecho Delivery" in docstrings, seed output, CLI descriptions | "Tera Delivery" | Operator-facing copy; identifiers untouched |
| `back/app/seeds/{wine,beer,pizza}_import.py` | User-Agent URL `github.com/satisfecho/pos` | `github.com/Aaditya022/Tera` | Outbound client identity points at Tera |
| `back/app/settings.py` | Example origins/domains `satisfecho.de`; ROADMAP comment | `your-domain.tld`; `ROADMAP.md` | Deployment-neutral examples |
| `back/app/loyalty_wallet.py` | Google Wallet logo `https://satisfecho.de/favicon.ico` | `PUBLIC_APP_BASE_URL` + `/favicon.ico`, else Tera GitHub raw favicon | No upstream asset dependency; configurable origin |
| `back/app/tse_service.py` | "not a claim of BSI certification by Satisfecho alone" | "...by the software authors alone" | Neutral disclaimer; TSE stub token preserved |
| `back/app/settings.py` | `EMAIL_FROM` fallback `noreply@satisfecho.de` | Unchanged in Phase 1, commented and flagged as a required deployment setting | Avoid inventing a Tera mailbox; Phase 2 adds production startup/runtime rejection |

`OrderChannel.satisfecho_delivery`, API paths, session markers, the TSE stub
token, models, migrations, auth, payments, tax, and tenant isolation are unchanged.

## Infrastructure, scripts, and config

| File | Change | Reason |
| --- | --- | --- |
| `config.env.example` | Mail fallback warning, "Tera Delivery" doc note, upstream Pass Type ID attribution | Deployment clarity |
| `scripts/link-commit-to-github-issues.sh`, `scripts/agent-feat-waiting-human-preflight.sh` | `AGENT_GH_REPO` default `satisfecho/pos` → `Aaditya022/Tera` | Automation targets this repository; env override preserved |
| `scripts/run-reservation-tests.sh` | Production URL removed from default `BASE_URLS` | Test-local defaults only; override still supported |
| `scripts/print-agent/print_agent.py` | "Satisfecho POS" doc, upstream URL example, `satisfecho-print-agent/1.0` UA | Tera identity |
| `scripts/cleanup-unpaid-public-delivery-on-server.sh` | Output copy "Satisfecho Delivery" → "Tera Delivery" | Operator-facing copy |
| `certbot/README.md` | Added upstream-deployment warning banner | Host names belong to the original project |
| `AGENTS.md` | Remote set to `Aaditya022/Tera`, branch policy changed to `main`, upstream automation marked off-limits | Prevent pushes to the upstream repository |
| `front/scripts/*.mjs` | Generic `BASE_URL` fallbacks `satisfecho.de` → `127.0.0.1:4202`; link assertions updated to Tera URLs; delivery smoke copy | Local defaults and matching assertions |
| `docs/README.md`, `README.md` | Links to the new rebranding documents | Discoverability |

Upstream-only tooling is intentionally not repointed: `front/scripts/test-amvara9-smoke.mjs`,
`front/scripts/record-promo-video.mjs`, `front/scripts/test-support-access.mjs`,
`front/sites/**`, `config/marketing-sites.json`, marketing/deploy scripts, and the
`docs/0001-*`/`0026-*`/`0027-*`/`0029-*`/`0057-*` runbooks. See
[`tera-legacy-compatibility.md`](tera-legacy-compatibility.md).

## What was not changed

- Angular architecture, routes, components structure, forms, guards, signals, SSR mode.
- FastAPI business logic, routers, schemas, models, migrations, auth, payments, taxes, WebSockets.
- `LICENSE`, copyright notices, contributor credits, historical changelogs, upstream attributions.
- Tenant data, demo fixtures (`Gustazo`), uploaded assets, database values.
- Any remote repository, deployment, or production system.
