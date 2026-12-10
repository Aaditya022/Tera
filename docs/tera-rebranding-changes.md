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
| `users/users.component.ts` | Comment named Satisfecho support | Comment marks it as the legacy upstream support account | Documented compatibility; email unchanged |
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
| `back/app/settings.py` | `EMAIL_FROM` fallback `noreply@satisfecho.de` | Unchanged, now commented and flagged as a required deployment setting | Avoid inventing a Tera mailbox; preserve email behavior |

`OrderChannel.satisfecho_delivery`, API paths, session markers, the TSE stub
token, models, migrations, auth, payments, tax, and tenant isolation are unchanged.
