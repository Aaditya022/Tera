# Tera Development Handover

## Current project status

Tera is a full-stack restaurant platform with an Angular frontend, a FastAPI backend, PostgreSQL and Redis, a WebSocket bridge, and Zerops-managed production services. The current `main` is stable and the production web deployment is active.

Live URL: https://web-2cea.prg1.zerops.app

Current production checks passed:

- `GET /` -> `200`, HTML.
- `GET /api/health` -> `200`, JSON.
- `GET /runtime-config.js` -> `200`, JavaScript, with `Cache-Control: no-store`.
- Authenticated WebSocket connection to `/ws/tenant/1` opened successfully.

## Latest main commit

`bba33ec248c8da3f6f00d7dd9135aa22a95f696a`

## Active development branches

- `main`
- `fix/production-stability`
- `refactor/tera-complete-rebranding`
- `backup/main-pre-rebrand-20261211`
- `archive/web-stability-probes`
