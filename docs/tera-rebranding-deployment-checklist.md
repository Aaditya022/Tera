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
| `PUBLIC_APP_BASE_URL` | Public HTTPS origin, e.g. `https://pos.example.com` | Used for canonical/OG URLs, wallet logo, QR flows, and build-time sitemap/robots publication |
| `EMAIL_FROM` | Tera-owned sender mailbox | Required whenever SMTP is configured; there is no fallback. Startup and send-time guards reject unset, malformed, display-name/list, or retired senders in every environment |
| SMTP settings | Real transactional mail provider | Verify SPF/DKIM/DMARC for the Tera domain |
| `API_URL`, `WS_URL` (frontend) | Public API/WebSocket origins | Must match the deployed reverse proxy |
| Terms / privacy URLs, company name | Tera legal entity and reviewed policies | Do not present upstream-operated legal text as Tera's own |
| Support contact | `SUPPORT_EMAIL` (optional) | Leave empty to hide the in-app support workflow; set it only to a mailbox you control. Upstream support addresses are rejected in production |
| Loyalty | Optional: Google/Apple Wallet issuer/keys | Wallet logo now derives from `PUBLIC_APP_BASE_URL/favicon.ico` |
| SaaS/marketing flags | Only enable what is actually operated by Tera | Upstream marketing synchronization is removed from builds; archived scripts require `ALLOW_ARCHIVED_UPSTREAM_TOOLS=1` |

## 2. Repository links and public metadata

- [ ] Set the GitHub repository remote to `https://github.com/Aaditya022/Tera.git`.
- [ ] Enable Issues and Discussions on the Tera repository (About, Dashboard,
      Pricing, provider auth, footer, and login link there).
- [ ] Build with `PUBLIC_APP_BASE_URL` set to the production origin so
      `front/scripts/publish-sitemap.mjs` writes the sitemap and robots line.
      With it unset, no sitemap is published. Keep the `satisfecho-delivery`
      feature slug unless redirects are added.
- [ ] Supply a real `front/public/og-image.png` (or rely on
      `PUBLIC_APP_BASE_URL/og-image.png` via the runtime SEO service).
- [ ] Confirm TLS/host configuration in `haproxy/`, `certbot/`, and compose
      overlays point at your host. `certbot/README.md` uses placeholder domains;
      substitute your own.

## 3. Backend and database

- [ ] Build/run the backend image (`back/Dockerfile`) and allow migrations to run
      as documented in the deployment guide.
- [ ] Verify `/health` and the API docs (`/docs`) load.
- [ ] Confirm no unexpected schema changes: this pass did not modify models or
      migrations.
- [ ] Check delivery flows: create a guest order, staff order, and status update;
      verify `order_channel = satisfecho_delivery` is still written and read.
- [ ] Check the support-access workflow matches `SUPPORT_EMAIL`: configured
      mailbox pre-fills; unset hides the action. Do not use an upstream address.
- [ ] Review existing upstream support users in each tenant. Changing `SUPPORT_EMAIL`
      changes the shortcut only; it does not revoke anyone's access.
- [ ] With SMTP enabled, verify a single valid operator-controlled sender (no
      display name or address list) in `EMAIL_FROM` and tenant SMTP overrides.
      A blank value is not a valid sender. Leaving SMTP unconfigured must disable
      mail without attempting an upstream fallback.
- [ ] Review existing historical support users with the read-only query in
      [`tera-legacy-infrastructure-elimination.md`](tera-legacy-infrastructure-elimination.md);
      rotate or disable them as needed.
- [ ] Run `python scripts/check-legacy-destinations.py` from the repository root.
- [ ] Check wallet pass generation uses the configured public origin.

## 4. Frontend build and validation

- [ ] `cd front && npm ci --ignore-scripts && npm run build -- --configuration production-static`
      succeeds with the committed lockfile (Node 22 LTS recommended; Node 26
      builds with a deprecation warning).
- [ ] With `PUBLIC_APP_BASE_URL` set, run `npm run sitemap:publish --prefix front`
      (or rely on the production Docker/Zerops build) and confirm 38 same-origin
      URLs plus the robots sitemap line; with it unset, confirm no sitemap.
- [ ] Load the landing page, About, Pricing, docs links, and provider auth; verify
      every GitHub link opens the Tera repository and no link points at the
      upstream project unless intentionally historical.
- [ ] Verify canonical/OG/Twitter metadata clearly reports the real deployment
      origin, not `satisfecho.de`.
- [ ] Verify locale switching and legal/support pages render in all 10 locales.
- [ ] Verify `robots.txt` is served and `sitemap.xml` is served with the
      production origin only when it was configured at build time.

## 5. Smoke tests

- [ ] Staff login, tenant switch, order creation (dine-in/takeaway/delivery).
- [ ] Guest public menu, booking, delivery checkout and tracking.
- [ ] Table QR flow and print-agent connectivity (`scripts/print-agent`).
- [ ] Reports, reservations, loyalty, promo settings.
- [ ] WebSocket updates reach the UI (`ws-bridge`).
- [ ] The automated Puppeteer scripts under `front/scripts/` run against the
      deployed origin where applicable; upstream-only and archived scripts are
      not run. Deployment smoke: `BASE_URL=https://your-domain.tld npm run
      test:deployment-smoke --prefix front`.

## 6. Rollback plan

- [ ] Back up the database and uploads volume before deploying.
- [ ] Keep the previous application images tagged and available.
- [ ] Rollback = redeploy previous images; no database migration reversal is
      required for this rebranding pass because the schema is unchanged.
- [ ] If SEO metadata was previously indexed under an upstream domain, deploy
      redirects/host canonicalization deliberately; do not point Tera at the
      upstream site.

## 7. Post-deployment checks

- [ ] Search rendered pages for "Satisfecho" outside approved legal/historical
      contexts; investigate any new user-visible occurrence.
- [ ] Run `python scripts/check-legacy-destinations.py` and confirm the build
      logs show no upstream marketing fetch.
- [ ] Monitor mail deliverability (sender must be a Tera mailbox).
- [ ] Confirm analytics/consent, if enabled, uses Tera properties.
- [ ] Record the deployment origin and configuration in the operator runbook.
