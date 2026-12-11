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

## Completed development phases

- Tera rebrand and legacy infrastructure elimination.
- Incident report and 502 recovery.
- Stabilization work:
  - Dynamic nginx DNS resolution using runtime resolver discovery.
  - Runtime configuration file generation for `/runtime-config.js`.
  - Sitemap template cleanup.
  - Manual deployment and rollback runbook.
- Successful Zerops web deployment:
  - Active web version: `zZQ8K62gQXaRb9F5zQvvJg`, sequence 10.
  - Rollback web version: `XVGoO6KdQkudxqdaytEXsg`, sequence 6, remains available.
  - API version `NSZ58j3tRgubqAZFn3XoPA`, sequence 14, remains active.

## Current production deployment status

- Project: `tera` (`TyAo1JtVR52AEL11hNRgFw`).
- API version: `NSZ58j3tRgubqAZFn3XoPA`, sequence 14, `ACTIVE`.
- Web version: `zZQ8K62gQXaRb9F5zQvvJg`, sequence 10, `ACTIVE`.
- Rollback web version: `XVGoO6KdQkudxqdaytEXsg`, sequence 6, `BACKUP`.
- Autoscaling: `1/1` for API and web.
- Live URL: https://web-2cea.prg1.zerops.app

## Known bugs and unresolved issues

1. **Email/support configuration:** `SUPPORT_EMAIL`, `EMAIL_FROM`, SMTP settings, and terms/privacy URLs remain unset, so support/contact features are intentionally inactive.
2. **Optional integrations:** Stripe, Revolut, Meta, loyalty, fiscal, and similar optional integrations are not configured in the current production environment.
3. **Full backend test suite:** Some backend tests still have pre-existing fixture/environment failures; use targeted checks for releases.

## Pending development tasks

- Complete the planned frontend UI/UX redesign while preserving all existing functionality.
- Configure the remaining email/support environment variables when those features are needed.
- Integrate the archived web stability probe scripts into a repeatable test workflow if desired.

## Local development setup instructions

1. Clone the repository:
   ```bash
   git clone https://github.com/Aaditya022/Tera.git
   cd Tera
   ```
2. Copy the environment template:
   ```bash
   cp config.env.example config.env
   ```
3. Edit `config.env` for non-secret values such as hostnames, ports, CORS origins, and feature flags.
4. Start the local stack:
   ```bash
   ./run.sh
   ```
   For hot reload and LAN access, use:
   ```bash
   ./run.sh -dev
   ```

## Required software and dependency versions

- Git.
- Node.js 22 or newer for the frontend.
- Python 3.12 or newer for the backend.
- Docker and Docker Compose.
- PostgreSQL 18.
- Redis 7.
- Google Chrome for Puppeteer-based tests.
- Zerops CLI for production deployments.

Frontend dependency highlights:

- Angular CLI 21.
- TypeScript 5.9.
- Angular core 21.0.8.

Backend dependency highlights:

- FastAPI.
- Uvicorn.
- SQLModel.
- psycopg 3.
- Pydantic Settings.
- bcrypt, python-jose, redis, slowapi, stripe, Pillow, requests, aiosmtplib, email-validator, phonenumbers, reportlab, openpyxl.

## Environment variable names and configuration requirements

Required or core variables:

- `POSTGRES_DB`
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `SECRET_KEY`
- `REFRESH_SECRET_KEY`
- `PRODUCTION`
- `CORS_ORIGINS`
- `API_URL`
- `WS_URL`

Optional variables:

- `ENABLE_API_DOCS`
- `ACCESS_TOKEN_EXPIRE_MINUTES`
- `REFRESH_TOKEN_EXPIRE_DAYS`
- `GOOGLE_ANALYTICS_MEASUREMENT_ID`
- `SAAS_PAYWALL_ENABLED`
- `SAAS_TRIAL_DAYS`
- `SAAS_PLAN_PRICE_CENTS`
- `SAAS_PLAN_CURRENCY`
- `PUBLIC_APP_BASE_URL`
- `SUPPORT_EMAIL`
- `EMAIL_FROM`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASSWORD`
- `STRIPE_SECRET_KEY`
- `STRIPE_PUBLISHABLE_KEY`
- `REVOLUT_MERCHANT_SECRET`
- `META_APP_ID`
- `META_APP_SECRET`
- `META_GRAPH_VERSION`
- `META_OAUTH_REDIRECT_URI`

Do not commit secret values.

## Frontend and backend startup commands

Local development stack:

```bash
./run.sh
```

Frontend development server:

```bash
cd front
npm ci --ignore-scripts
npm start
```

Frontend production-static build:

```bash
cd front
npm run build -- --configuration production-static
```

Backend with a local virtual environment:

```bash
cd back
python -m venv .venv
.venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8020 --reload
```

## Database setup instructions

1. Copy `config.env.example` to `config.env`.
2. Edit the non-secret values.
3. Start the local stack:
   ```bash
   ./run.sh
   ```
   The runner starts PostgreSQL, Redis, the backend, frontend, and WebSocket bridge, and runs migrations.

For a manual database setup:

```bash
docker compose --env-file config.env up -d db redis
docker compose --env-file config.env exec back python -m app.migrate
```

## Zerops deployment instructions

Use the Zerops CLI with the existing project and service IDs. For a web-only deployment:

```bash
zcli service push web -P <project-id> --workspace-state clean
```

For an API deployment:

```bash
zcli service push api -P <project-id> --workspace-state clean
```

See `docs/production-deployment-runbook.md` for baseline, backup, health, and rollback requirements.

## Instructions for continuing development on another computer

1. Clone the repository.
2. Copy `config.env.example` to `config.env`.
3. Edit only non-secret configuration values.
4. Run `./run.sh` or `./run.sh -dev`.
5. For production work, use the existing Zerops CLI and the runbook in `docs/production-deployment-runbook.md`.

## Next planned phase

Complete the frontend UI/UX redesign while preserving all existing functionality.
