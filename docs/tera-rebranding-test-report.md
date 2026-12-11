# Tera rebranding test report (2026-12-10)

Branch: `refactor/tera-complete-rebranding` (based on `main` @ `c8239ce`).
Environment: Windows 11 Home 10.0.26300, PowerShell 5.1, Node v26.13.0,
npm 11.20.0, git 2.55.0. No Docker, WSL, Python, PostgreSQL, or Redis was
available, and installing them was explicitly declined by the operator. No live
stack was running.

## Baseline vs. after changes

A clean worktree of `main` @ `c8239ce` was built before comparing results:

| Check | Baseline (`main`) | After changes | Result |
| --- | --- | --- | --- |
| `npm ci --ignore-scripts` (front) | Pass (662 packages) | Pass (662 packages) | Same dependency tree |
| `npm run build` (Angular 21 production) | Pass, 40.05 s bundle generation | Pass, 46.39 s bundle generation | **Pass** |
| TypeScript/Angular errors | None | None | **Pass** |
| NG8107 optional-chain warnings (`menu.component.html`) | 4 | 4 | Pre-existing, unchanged |
| `menu.component.scss` budget warning (42.14 kB > 40 kB) | Yes | Yes | Pre-existing, unchanged |
| CommonJS warnings (`dijkstrajs`, `pngjs` via `qrcode`) | 2 | 2 | Pre-existing, unchanged |
| Node 26 `module.register()` deprecation | Yes | Yes | Tooling warning, not from this change |
| `front/public/i18n/*.json` parse (10 locales) | Not run | 10/10 valid | **Pass** |
| Sitemap XML parse (then `front/public/sitemap.xml`) | Not run | Valid | **Pass**; Phase 3 replaced it with a build-time template |
| `git diff --check` | n/a | Clean | **Pass** |

Output location after changes: `front/dist/front`. Initial bundle 452.74 kB raw /
116.60 kB transfer (unchanged architecture; no new dependencies).

Baseline and after builds produce the same warning set, so no regression was
introduced by the rebranding edits.

## Phase 2 verification (2026-12-10)

Phase 2 added configurable support identity, production mail-sender guards,
legal/marketing copy updates, and the frontend redesign inventory. Checks run on
the modified worktree:

| Check | Result |
| --- | --- |
| `npm run build` | **Pass**, 29.29 s bundle generation; same pre-existing warning set |
| `npm test -- --watch=false --browsers=ChromeHeadless` | **Pass**, 18/18 specs (3 spec files) |
| `git diff --check` | Clean |
| i18n JSON parse (10 locales) | 10/10 valid |
| `node front/scripts/test-about.mjs` / `test-support-access.mjs` | **Not run** (require a running stack) |
| `pytest back/tests/test_email_from_production.py` | **Not run** (no Python/Docker) |

The new backend test file covers production startup rejection/acceptance and the
runtime send guard with `aiosmtplib.send` mocked. It must be executed on a
Python-capable host before a production rollout.

### Recovery verification (2026-12-11)

- Production Angular browser/server build passed (44.802 s); ChromeHeadless passed
  all 18 Jasmine specs. All 10 locale files parse and their key paths match HEAD
  at recovery (`54eb859`).
- Puppeteer `test:about`, `test:features`, and `test:landing-provider-links` passed
  against the built browser bundle on loopback using `index.csr.html` and empty
  runtime configuration. No backend was simulated. These check UI and links only.
- `test:landing-version` displayed the version but failed its seeded restaurant
  assertion without the backend; `test:pricing` could not read `/api/saas/config`.
  The authenticated support test, backend pytest, Docker build and live integration
  suites remain blocked: no local stack, usable Python interpreter or Docker CLI.
- Recovery tightened blank/malformed sender validation and added coverage for
  tenant SMTP overrides. No live mail was sent.

## Phase 3 verification (2026-12-11)

Phase 3 removed the remaining active upstream mail fallback, marketing
synchronization, redirect targets, and hardcoded sitemap origin, and added a
regression scanner plus destination-policy tests. Environment: same Windows host;
no Docker; `uv` Python 3.12.13 was used for standalone Python checks (it lacks the
backend service dependencies).

| Check | Result |
| --- | --- |
| `python scripts/check-legacy-destinations.py` | **Pass**, checked 555 runtime, deployment and smoke-test files |
| `npm run build -- --configuration production-static` | **Pass**, bundle generation 37.6 s; same pre-existing warnings |
| `npm test -- --watch=false --browsers=ChromeHeadless` | **Pass**, 21/21 specs |
| `tsc -p tsconfig.app.json --noEmit` / `tsconfig.spec.json` | **Clean** |
| `python -m compileall back/app back/tests back/scripts` | **Clean** |
| `python -m unittest ... test_deployment_destinations.py` | **Pass**, 3 tests |
| Sitemap publisher, valid origin | 38 URLs, all same-origin; robots sitemap line present |
| Sitemap publisher, retired origin | Rejected, non-zero exit |
| Sitemap publisher, unset origin | No sitemap; robots has no sitemap line |
| `node --check` on new/renamed scripts | **Clean** |
| Puppeteer about / features / landing-provider-links | **Pass** against the built bundle on loopback |
| `git diff --check` | **Clean** |

New coverage:

- `back/tests/test_deployment_destinations.py` exercises the retired-host and
  allowed-destination rules without service dependencies.
- `back/tests/test_email_from_production.py` now covers the empty default, the
  all-environment send guard, and tenant override rejection.
- `front/src/app/users/support-access.spec.ts` covers the hidden action when the
  mailbox is unset, pre-fill when configured, and generated `mailto:` link.
- `front/scripts/publish-sitemap.mjs` behavior was verified for valid, retired,
  and unset origins.

Still blocked: backend `pytest` (missing FastAPI, pydantic-settings,
email-validator, pytest in the host interpreter), Docker image builds, and
full-stack E2E/live mail. See the Phase 3 document for the operator checklist.

## Verification performed

- Full production Angular build, twice (baseline worktree and modified tree).
- JSON validity for all 10 locales in `front/public/i18n/`.
- XML validity for the sitemap template (the Phase 1 snapshot used `front/public/sitemap.xml`).
- `git diff --check` (no whitespace/conflict markers).
- Source review confirming no API route, enum value, session marker, translation
  key, migration, auth, payment, or tax code was renamed. See
  [`tera-legacy-compatibility.md`](tera-legacy-compatibility.md).
- Repository-wide case-insensitive scan for legacy terms, recorded in
  [`tera-rebranding-inventory.tsv`](tera-rebranding-inventory.tsv) (1,110
  reference rows, all classified; 2 flagged for deployment configuration).
- Test-script expectations updated where they assert repository/documentation URLs
  (`test-landing-provider-links.mjs`, `test-settings-loyalty-docs.mjs`,
  `test-settings-printing-docs.mjs`) so assertions match the new Tera links.

## Not executed (blocked)

| Area | Reason | Residual risk |
| --- | --- | --- |
| Backend `pytest` / API tests | No backend dependencies or Docker on host | Low: backend business logic/schema untouched; destination-policy tests execute standalone (3 pass), but `test_email_from_production.py` and the full suite are not executed here |
| Database migrations | No PostgreSQL; no schema changes in this pass | None expected |
| Live stack smoke tests | No Docker/WSL; stack cannot run | Medium: runtime behavior not exercised here; a deployment smoke test is required |
| Puppeteer E2E (`front/scripts/*.mjs`) | Requires a running app and Chrome; no stack available | Medium: verify on the deployment host with the checklist |
| Email, wallet, TSE, WebSocket flows | Require configured external services | Low/medium: only display/config values changed; verify per deployment checklist |
| Docker compose build | Docker unavailable (operator declined installation) | Verify image build during deployment |

These gaps are also listed in
[`tera-rebranding-deployment-checklist.md`](tera-rebranding-deployment-checklist.md).
No backend or full-stack E2E test is reported as passed in this document.

## Commands used

```powershell
# modified tree
cd front
npm ci --ignore-scripts
npm run build
npm test -- --watch=false --browsers=ChromeHeadless

# clean baseline (separate git worktree at main)
git worktree add <temp>/tera-baseline HEAD
cd <temp>/tera-baseline/front
npm ci --ignore-scripts
npm run build
git worktree remove --force <temp>/tera-baseline
```

## Verdict

Frontend compilation, unit specs, destination-policy tests, sitemap publication
cases, and the legacy-destination scanner **pass**, with only the pre-existing
warnings listed above. Backend service tests, Docker builds, and end-to-end
verification remain **blocked by the environment** and must be completed on a
Docker/Python-capable host before production rollout. No regression was observed
in the checks that could be executed.
