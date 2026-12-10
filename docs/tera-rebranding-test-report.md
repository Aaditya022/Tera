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
| `front/public/sitemap.xml` XML parse | Not run | Valid | **Pass** |
| `git diff --check` | n/a | Clean | **Pass** |

Output location after changes: `front/dist/front`. Initial bundle 452.74 kB raw /
116.60 kB transfer (unchanged architecture; no new dependencies).

Baseline and after builds produce the same warning set, so no regression was
introduced by the rebranding edits.

## Verification performed

- Full production Angular build, twice (baseline worktree and modified tree).
- JSON validity for all 10 locales in `front/public/i18n/`.
- XML validity for `front/public/sitemap.xml`.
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
| Backend `pytest` / API tests | No Python interpreter and no Docker on host | Low: backend business logic/schema untouched; changes are docstrings, seed copy, URL constants, UA strings, wallet logo URL, and disclaimer text |
| Database migrations | No PostgreSQL; no schema changes in this pass | None expected |
| Live stack smoke tests | No Docker/WSL; stack cannot run | Medium: runtime behavior not exercised here; a deployment smoke test is required |
| Puppeteer E2E (`front/scripts/*.mjs`) | Requires a running app and Chrome; no stack available | Medium: verify on the deployment host with the checklist |
| Email, wallet, TSE, WebSocket flows | Require configured external services | Low/medium: only display/config values changed; verify per deployment checklist |
| Docker compose build | Docker unavailable (operator declined installation) | Verify image build during deployment |

These gaps are also listed in
[`tera-rebranding-deployment-checklist.md`](tera-rebranding-deployment-checklist.md).
No backend or E2E test is reported as passed in this document.

## Commands used

```powershell
# modified tree
cd front
npm ci --ignore-scripts
npm run build

# clean baseline (separate git worktree at main)
git worktree add <temp>/tera-baseline HEAD
cd <temp>/tera-baseline/front
npm ci --ignore-scripts
npm run build
git worktree remove --force <temp>/tera-baseline
```

## Verdict

Frontend compilation and static asset validation **pass**, with only the
pre-existing warnings listed above. Backend and end-to-end verification remain
**blocked by the environment** and must be completed on a Docker-capable host
before production rollout. No regression was observed in the checks that could be
executed.
