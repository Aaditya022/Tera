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
