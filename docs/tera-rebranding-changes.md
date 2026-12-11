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
`front/scripts/record-promo-video.mjs`, `front/sites/**`,
`config/marketing-sites.json`, marketing/deploy scripts, and the
`docs/0001-*`/`0026-*`/`0027-*`/`0029-*`/`0057-*` runbooks. See
[`tera-legacy-compatibility.md`](tera-legacy-compatibility.md). Phase 3
supersedes part of this list: marketing/deploy scripts are archived behind a
guard, the smoke test was renamed to `test-deployment-smoke.mjs`, and
`front/sites/**` is no longer built or served.

## Phase 2 (2026-12-10): configurable support and mail identity, legal copy

Phase 1 intentionally left two deployment-owned values in place: the upstream
support account and the upstream `EMAIL_FROM` fallback. Phase 2 removes the
active support identity and makes both values safe when a deployment is
misconfigured, without inventing a Tera mailbox or domain.

### Support access

| File | Change |
| --- | --- |
| `back/app/settings.py` | New optional `support_email` (`SUPPORT_EMAIL`); production rejects upstream `satisfecho.de` support addresses and malformed values |
| `back/app/main.py` | New public, rate-limited `GET /public/support-contact`; returns a configured support email or null |
| `front/src/app/services/api.service.ts` | `PublicSupportContact` and `getPublicSupportContact()` |
| `front/src/app/users/users.component.ts` | Removed `SUPPORT_USER_EMAIL`; loads the configured mailbox, pre-fills it, hides the support action when unset, and normalizes comparisons |
| `front/scripts/test-support-access.mjs` | Asserts the action is hidden when `SUPPORT_EMAIL` is unset, or pre-filled when set |
| `config.env.example`, `docs/testing.md`, deployment/legacy docs | Document `SUPPORT_EMAIL`; no default support address |

The workflow still creates an owner/admin-authorized admin user only when the
operator deliberately configures a mailbox. Existing historical database users
are not deleted or rotated automatically; operators should review them.

### Mail sender safety

| File | Change |
| --- | --- |
| `back/app/settings.py` | `_is_legacy_upstream_email()` detects `satisfecho.de` and subdomains; production startup rejects the legacy `EMAIL_FROM` once SMTP credentials are configured, and rejects upstream/malformed `SUPPORT_EMAIL` |
| `back/app/email_service.py` | `send_email()` refuses legacy From addresses in production; `test_smtp_connection()` reports a safe configuration error |
| `back/tests/test_email_from_production.py` | New subprocess tests for startup acceptance/rejection plus runtime send-guard tests with `aiosmtplib.send` mocked |

The local/test default remains `noreply@satisfecho.de` so
`back/tests/test_settings_defaults.py` and development workflows are unchanged.
Production SMTP configuration is now the trigger for startup rejection, and
runtime sends are blocked regardless of tenant-level SMTP settings.

### Legal and marketing copy

Updated 15 keys in each of the 10 locale files (`ar`, `bg`, `ca`, `de`, `en`,
`es`, `fr`, `hi`, `ur`, `zh-CN`):

- Terms and privacy titles/intros no longer name the upstream service or domain;
  platform responsibility is described as the platform operator's.
- `LANDING.COMPANY_OPERATOR`, `ABOUT_PAGE.COMPANY_BODY`, and
  `ABOUT_PAGE.OPEN_SOURCE_BODY` describe Tera as an independent distribution while
  preserving Satisfecho POS / Amvara Consulting S.L. attribution.
- `LANDING.OPEN_SOURCE_TAGLINE` is location-neutral.
- Support labels are provider-neutral (`Add support access`, `Support`,
  `Support` default display name).
- `FEATURE_DETAIL` open-source benefit now points to the project issue tracker,
  not a commercial support offer.
- `scripts/seed-feature-detail-i18n.py` carries the same updated benefit copy so
  re-seeding cannot reintroduce the old marketing line.

`front/src/app/services/seo.service.ts` now describes Tera independently on
`/about`; `front/scripts/test-about.mjs` asserts the upstream `Satisfecho POS`
attribution instead of the operator name. `docs/README.md`, `README.md`,
`docs/testing.md`, `docs/tera-legacy-compatibility.md`, and
`docs/tera-rebranding-deployment-checklist.md` were updated to match.

### Other Phase 2 changes

- `.env.example`: provider test email defaults to
  `provider@your-restaurant.com` instead of an upstream mailbox.
- `AGENTS.md`: mail-test guidance now requires an operator-controlled inbox
  without hardcoding an upstream address.
- `config.env.example`: production secret replacement, host-cron, wallet Pass
  Type ID, and mail-sender guidance no longer assume the upstream host.
- `docs/tera-frontend-redesign-inventory.md`: new frontend redesign inventory
  (routes, shared shells, tokens, breakpoints, complexity hotspots, dependencies).

### Phase 2 verification

- `npm run build`: pass in 29.29 s; same pre-existing NG8107, menu SCSS budget,
  CommonJS, and Node deprecation warnings as Phase 1.
- `npm test -- --watch=false --browsers=ChromeHeadless`: **18/18 pass**.
- `git diff --check`: clean.
- Backend tests: **not executed** (no Python/Docker); `back/tests/test_email_from_production.py`
  must run on a capable host before deployment.

## What was not changed

- Angular architecture, routes, components structure, forms, guards, signals, SSR mode.
- FastAPI business logic, routers, schemas, models, migrations, auth, payments, taxes, WebSockets.
- `LICENSE`, copyright notices, contributor credits, historical changelogs, upstream attributions.
- Tenant data, demo fixtures (`Gustazo`), uploaded assets, database values.
- Any remote repository, deployment, or production system.

## Phase 3 (2026-12-11): legacy infrastructure elimination

Phase 3 removes active upstream destinations rather than relabelling them. The
full matrix, retained identifiers, scanner scope, and operator remediation steps
are in
[`tera-legacy-infrastructure-elimination.md`](tera-legacy-infrastructure-elimination.md).

### Backend

| File | Change |
| --- | --- |
| `back/app/settings.py` | `EMAIL_FROM` default is empty; shared `is_deployment_mailbox()`; `_validate_deployment_destinations` validates operator URLs, sender, and support mailbox in every environment |
| `back/app/deployment_destinations.py` | New retired-host and allowed-HTTP-destination policy module |
| `back/app/email_service.py` | Send guard applies in every environment; SMTP test uses the configured sender; tenant sender overrides rejected when retired/malformed |
| `back/app/main.py` | Public URL normalization, Revolut redirect validation, tenant SMTP/sender validation |
| `back/app/newsletter_html.py`, `back/app/saas_routes.py` | Newsletter links and checkout return URLs use the destination policy |
| `back/app/reports_routes.py`, `front/src/app/reports/reports.component.ts` | Export filenames `pos2-sales-*` became `tera-sales-*` |
| `back/tests/conftest.py`, `test_deployment_destinations.py`, `test_email_from_production.py` | Mail capture fixture, standalone destination tests, empty-default/send-guard coverage |
| Seed scripts, `back/scripts/debug_smtp.py`, diagnostic scripts | Removed upstream host wording and secret-prefix printing |

### Frontend

| File | Change |
| --- | --- |
| `front/src/environments/deployment-endpoint.ts` + environment files | Reject retired API/WebSocket origins at runtime configuration |
| `front/src/app/users/support-access.spec.ts` | Hidden, pre-filled, and `mailto:` support-access states |
| `front/scripts/test-mailbox.mjs` | Mutating smoke tests require a controlled inbox; no mailbox defaults |
| `front/scripts/sitemap.template.xml`, `publish-sitemap.mjs` | Sitemap routes preserved; output written only for a valid non-retired origin |
| `front/public/robots.txt` | No upstream comment or placeholder sitemap line |
| `front/scripts/test-deployment-smoke.mjs`, `front/package.json` | `test:amvara9-smoke` renamed to `test:deployment-smoke`, loopback default; `sitemap:publish` script added |

### Build, deployment, and operations

- Marketing-site sync removed from `front/docker-entrypoint.sh`,
  `docker-compose.yml`, `docker-compose.dev.yml`, `front/angular.json`,
  `front/Dockerfile.prod`, `front/nginx.conf`, `zerops.yaml`, and
  `zerops-web.conf`; the dev host port 80 mapping was removed.
- Nine upstream scripts are archived behind `ALLOW_ARCHIVED_UPSTREAM_TOOLS=1`
  (marketing sync/deploy, upstream preflights, promote, deploy-amvara9, flatten).
- `config.env.example`, `config.env.production.example`, `.secrets.example`, and
  `config/marketing-sites.json` reflect the no-fallback and archived-tool rules.
- `certbot/README.md`, `certs/README.md`, and `haproxy/README.md` use operator
  placeholders instead of upstream hosts.
- `scripts/check-legacy-destinations.py` is the regression gate; `README.md`,
  `AGENTS.md`, and the docs set were updated.

### Superseded earlier entries

- `front/public/sitemap.xml` is gone; the sitemap is generated at build time from
  the template.
- The `noreply@satisfecho.de` local/test fallback is gone; mail is disabled until
  a valid sender is configured.
- Marketing/deploy tooling is archived; `front/sites/**` is inert and not served.

### Verification

- `scripts/check-legacy-destinations.py`: 555 files, pass.
- Production-static Angular build: pass (37.6 s; pre-existing warnings only).
- ChromeHeadless Jasmine: 21/21 pass; TypeScript checks clean; Python
  `compileall` clean; destination-policy unittest 3/3 pass.
- Sitemap publisher: 38 same-origin URLs; rejects retired origin; emits nothing
  when unset.
- Backend service tests, Docker builds, and full-stack E2E remain blocked in this
  environment.
