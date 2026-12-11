# Legacy infrastructure elimination (Phase 3, 2026-12-11)

Scope: remove every active runtime, build, deployment, SEO, redirect, email,
and automation dependency on the upstream Satisfecho/Amvara infrastructure. The
rebrand keeps data, API contracts, and fiscal integrations intact; it does not
invent a Tera domain, mailbox, or legal entity.

## Policy

- Retired destinations are `satisfecho.de` (and subdomains), `amvara.de` (and
  subdomains), the `amvara9` host, and upstream GitHub repositories used as
  synchronization targets.
- No runtime default may point at a retired destination. A missing operator value
  disables the feature (mail, sitemap) instead of falling back upstream.
- Required legal attribution, history, and persisted compatibility identifiers
  remain; they are never used as active destinations.
- Archived upstream operator tools may remain only behind an explicit guard and
  are never invoked by Tera builds or deployments.

## Email and support identity

| Control | Behavior |
| --- | --- |
| `EMAIL_FROM` default | Empty string in every environment; no upstream fallback |
| Startup validation | If SMTP is configured or `EMAIL_FROM` is set, it must be one valid mailbox on a non-retired domain (all environments) |
| Runtime send guard | `send_email()` refuses an unset, malformed, display-name/list, or retired sender in every environment, even with tenant SMTP overrides |
| SMTP test | Uses the configured sender as the test recipient instead of the SMTP username |
| Tenant overrides | Tenant `smtp_host` must be non-retired; tenant `email_from` must be a valid non-retired mailbox |
| Support access | `SUPPORT_EMAIL` is optional and has no default; startup rejects retired or malformed values, and `/public/support-contact` returns `null` when unset |
| Test mail | Pytest captures `aiosmtplib.send`; smoke scripts require a controlled inbox through `test-mailbox.mjs`; fixtures use `@example.org` / `tera.test` |

With SMTP unset or invalid, mail is skipped and the application keeps working.
No message is sent to an upstream mailbox.

## Redirects, links, and public URLs

- Operator URL settings (`PUBLIC_APP_BASE_URL`, legal URLs, Meta OAuth redirect,
  product vision endpoint, Wallet base URL, fiscal/TSE base URLs) are validated
  as HTTP(S) origins without credentials, backslashes, or retired hosts.
- Newsletter click targets must resolve to a public HTTP(S) URL that is not a
  retired host.
- Revolut payment `redirect_url` / `cancel_url` and SaaS checkout
  `success_url` / `cancel_url` are validated before use.
- Tenant public terms/privacy/website URLs are normalized and rejected when they
  point at retired hosts.
- Frontend runtime API/WebSocket configuration rejects retired origins through
  `front/src/environments/deployment-endpoint.ts`.
- The wallet logo derives from the configured public origin; no upstream asset is
  fetched.

## Outbound marketing synchronization removed

The previous flow fetched upstream marketing microsite artifacts at container
start (GitHub token or sibling repositories) and generated nginx includes. That
flow was removed from:

- `front/docker-entrypoint.sh`
- `docker-compose.yml`, `docker-compose.dev.yml`, `docker-compose.prod.yml`
- `front/Dockerfile.prod`, `front/angular.json`, `front/nginx.conf`
- `zerops.yaml`, `zerops-web.conf`

`front/sites/**` is no longer copied into images, mounted, or served. The
`config/marketing-sites.json` manifest and the upstream marketing scripts are
archived behind `ALLOW_ARCHIVED_UPSTREAM_TOOLS=1`, are documented as
upstream-only, and are excluded from normal builds. The development-only host
port 80 mapping for marketing slugs was removed as well.

## SEO sitemap generated from configuration

- `front/public/sitemap.xml` was removed from the tracked public assets.
- `front/scripts/sitemap.template.xml` holds the route list with a
  `https://your-domain.tld` placeholder.
- `front/scripts/publish-sitemap.mjs` validates `PUBLIC_APP_BASE_URL` and writes
  `sitemap.xml` plus the `Sitemap:` line in the built `robots.txt` only when a
  valid, non-retired origin is configured. Without the variable, no sitemap is
  published and robots.txt advertises none.
- The production Docker build (`front/Dockerfile.prod`) and Zerops build invoke
  the publisher after `ng build`. Operators can run
  `npm run sitemap:publish --prefix front`.

## Archived upstream tooling

These scripts now exit with status 2 unless `ALLOW_ARCHIVED_UPSTREAM_TOOLS=1`:

- `scripts/sync-all-marketing-sites.sh`
- `scripts/fetch-marketing-artifact.sh`
- `scripts/marketing-repos-preflight.sh`
- `scripts/refresh-expired-marketing-artifacts.sh`
- `scripts/trigger-marketing-deploy.sh`
- `scripts/deploy-amvara9.sh`
- `scripts/upstream-repos-preflight.sh`
- `scripts/promote-development-to-master.sh`
- `scripts/flatten-marketing-for-angular.sh`

The deployment smoke script was renamed from `test-amvara9-smoke` to
`test:deployment-smoke` / `front/scripts/test-deployment-smoke.mjs` and defaults
to loopback, never an upstream site.

## Deliberately retained (not active destinations)

| Item | Reason |
| --- | --- |
| `satisfecho_delivery` DB/API value, `/orders/satisfecho-delivery`, public delivery routes, session marker, translation keys, feature slug | Persisted contracts; renaming needs a migration and redirect window |
| `SatisfechoDeliveryOrderCreate`, `isSatisfechoDelivery`, related internal names | API/client compatibility; comments use Tera wording |
| `POS2` network/volume/container names | Existing deployment identifiers and volumes |
| `SatisfechoTSEStub1` | Fiscal stub token written into transaction payloads; changing it alters persisted fiscal data |
| Applied migrations and their comments | Immutable database history |
| `LICENSE`, copyright notices, upstream attribution links, `CHANGELOG.md`, historical runbooks (`docs/0001-*`, `docs/0026-*`, `docs/0027-*`, `docs/0057-*`) | Required attribution and historical record |
| `front/sites/**` and `config/marketing-sites.json` | Inert upstream marketing assets; not built, copied, or served |
| `Gustazo` demo data and the wine importer's third-party endpoints | Data and independent third-party integrations, not upstream infrastructure |

## Regression gate

`scripts/check-legacy-destinations.py` scans tracked and untracked runtime,
deployment, frontend, root-script, and smoke-test files (excluding Markdown and
the ledgers) for retired destinations. It decodes URL/base64 obfuscation, allows
the exact denylist definitions, and skips only files carrying the archived-tool
guard. Run from the repository root:

```bash
python scripts/check-legacy-destinations.py
```

## Historical support-account review (operator action)

Existing databases may still contain a user row created for the upstream support
mailbox. Nothing is deleted or locked automatically. Review first with a
read-only query (adapt the table name if your schema differs):

```sql
SELECT id, tenant_id, email, role
FROM "user"
WHERE lower(email) LIKE '%@satisfecho.de' OR lower(email) LIKE '%@amvara.de';
```

Then rotate the password or disable/remove the account through normal user
management. Configure `SUPPORT_EMAIL` only with a mailbox you control. Existing
sessions are not revoked by configuration changes.

## Verification (2026-12-11)

| Check | Result |
| --- | --- |
| `python scripts/check-legacy-destinations.py` | Pass - checked 555 runtime, deployment and smoke-test files |
| `npm run build -- --configuration production-static` | Pass in 37.6 s; pre-existing warnings only |
| `npm test -- --watch=false --browsers=ChromeHeadless` | Pass - 21/21 specs |
| `tsc -p tsconfig.app.json --noEmit` / `tsconfig.spec.json` | Clean |
| `python -m compileall back/app back/tests back/scripts` | Clean |
| `python -m unittest back/tests/test_deployment_destinations.py` | Pass - 3 tests |
| Sitemap publisher with valid origin | 38 same-origin URLs; robots.txt advertises the sitemap |
| Sitemap publisher with `satisfecho.de` | Rejected with non-zero exit |
| Sitemap publisher with unset origin | No sitemap emitted; robots.txt has no sitemap line |
| Puppeteer about / features / provider links | Pass against the built bundle on loopback |

Blocked in this environment: backend `pytest` (host interpreter lacks FastAPI,
pydantic-settings, email-validator, pytest), Docker builds, and full-stack E2E
(no running stack). See the test report for residual risk.

## Rollback

The changes are configuration and code only; no schema migration was introduced.
Rollback is a redeploy of the previous images plus the previous environment file.
The archived scripts remain disabled by default, so a rollback does not restart
upstream synchronization by itself. Re-enabling any archived tool requires
`ALLOW_ARCHIVED_UPSTREAM_TOOLS=1` and operator review.

## Related documents

- [Rebranding audit](tera-rebranding-audit.md)
- [Change log](tera-rebranding-changes.md)
- [Legacy compatibility](tera-legacy-compatibility.md)
- [Deployment checklist](tera-rebranding-deployment-checklist.md)
- [Test report](tera-rebranding-test-report.md)
