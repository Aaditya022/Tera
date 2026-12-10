# Tera rebranding deployment checklist

Use this checklist when deploying the rebranded code. Nothing in this repository
fabricates a Tera production domain, mailbox, or legal entity; every item below
must be supplied by the operator.

## 1. Required configuration (`config.env`)

| Setting | Requirement | Notes |
| --- | --- | --- |
| `SECRET_KEY`, `REFRESH_SECRET_KEY` | Unique long random values | Never reuse demo keys |
| `POSTGRES_*` | Production database credentials | Back up before upgrading |
| `CORS_ORIGINS` | Comma-separated real frontend origin(s) | Use the Tera origin, not `satisfecho.de` |
| `PUBLIC_APP_BASE_URL` | Public HTTPS origin, e.g. `https://pos.example.com` | Used for canonical/OG URLs, wallet logo, QR flows |
| `EMAIL_FROM` | Tera-owned sender mailbox | The legacy `noreply@satisfecho.de` fallback is unsafe for production |
| SMTP settings | Real transactional mail provider | Verify SPF/DKIM/DMARC for the Tera domain |
| `API_URL`, `WS_URL` (frontend) | Public API/WebSocket origins | Must match the deployed reverse proxy |
| Terms / privacy URLs, company name | Tera legal entity and reviewed policies | Do not present upstream-operated legal text as Tera's own |
| Support contact | Tera support channel | Decide whether to keep the legacy in-app support account (see compatibility doc) |
| Loyalty | Optional: Google/Apple Wallet issuer/keys | Wallet logo now derives from `PUBLIC_APP_BASE_URL/favicon.ico` |
| SaaS/marketing flags | Only enable what is actually operated by Tera | Upstream marketing automation is off-limits |
