# Legacy compatibility and retained identifiers

Tera must remain behaviorally compatible with the upstream data model, API, and
deployment history. The identifiers below intentionally retain legacy wording.
They are not user-facing branding. Renaming any of them would risk persisted
orders, client integrations, translation lookups, migrations, or deployment
automation; this pass does not do so.

## Functional contracts (must not be renamed casually)

| Identifier | Location | Why it is retained |
| --- | --- | --- |
| `satisfecho_delivery` (`OrderChannel` value, `order_channel` DB value) | `back/app/models.py`, API, Angular models, tests | Persisted order rows and filters use this string; renaming requires a data migration and client compatibility window |
| `/orders/satisfecho-delivery` | staff API, `api.service.ts`, scripts | Public HTTP contract used by the frontend and integrations |
| `/public/tenants/{id}/satisfecho-delivery` and `.../satisfecho-delivery-config` | public API, delivery checkout | Guest checkout contract |
| `PUBLIC_SATISFECHO_DELIVERY_SESSION_ID` / `public_satisfecho_delivery` session keys | backend session handling, tests | Active session correlation; renaming drops in-flight guest carts |
| `OrderChannel.SATISFECHO_DELIVERY`, `SATISFECHO_DELIVERY` translation key | backend/i18n | Channel mapping and locale lookup |
| `SATISFECHO_DELIVERY` feature landing slug (`front/src/app/features/feature-landings.ts`, sitemap) | SEO routing | Public URL slug; renaming breaks inbound links unless redirected |
| `SatisfechoDeliveryOrderCreate`, `PublicSatisfechoDeliveryConfig`, `isSatisfechoDelivery`, `create_satisfecho_delivery_order` | Angular service/interfaces, backend | Internal API naming; comments renamed, identifiers kept |
| `SatisfechoTSEStub1` | TSE stub token defaults | Test/development stub value referenced by configuration |
| Migration revisions and file names under `back/alembic/versions/` | DB history | Alembic revision graph; never rename applied migrations |
| `POS2` network/volume/container names | compose files, deploy scripts, docs | Infrastructure addresses; changing them breaks existing deployments and volumes |
| `Gustazo` demo fixtures | i18n/demo content/seeds | Demo tenant content is data, not product branding |
| `SUPPORT_EMAIL` (optional deployment setting) | support-access workflow | Replaced the hardcoded upstream identity in Phase 2. Unset hides the owner/admin support action; existing DB users are untouched |
| `noreply@satisfecho.de` (`EMAIL_FROM` fallback) | backend settings, `config.env.example`, tests | Retained only for local dev/tests. Production rejects it at startup when SMTP is configured and blocks it at send time |
| `satisfecho-delivery` feature demo route | Angular route/feature data | Compatibility with existing links/tests |

## Legal, historical, and attribution content (preserve)

- `LICENSE` and copyright notices; upstream project name and authors.
- `CHANGELOG.md` history and release notes.
- `README.md` upstream attribution and badges that describe the original project.
- `docs/` historical audits, deployment reports, CI runbooks, manual operator
  notes, and upstream issue/MR links.
- Terms-of-service and privacy translations that identify the original operator /
  company. These were **not** rewritten as Tera legal promises; a deployment that
  presents them as its own terms must review and replace them with its own legal
  entity and contact details.
- Upstream marketing content (`front/sites/**`, `config/marketing-sites.json`) and
  upstream-operated tools (`test-amvara9-smoke.mjs`, `record-promo-video.mjs`,
  `test-support-access.mjs`, marketing/deploy scripts and related docs).

## Risk note: the upstream support account

`support@satisfecho.de` is a real upstream-operated identity with owner access to
support-enabled tenants by design. Retaining it preserves the documented support
workflow, but it is an operational dependency on a third party. A future Tera
release should:

1. Introduce a Tera-owned support identity and make it configurable
   (`SUPPORT_USER_EMAIL` already exists).
2. Update the support-access checks and translations in the same change.
3. Rotate/disable the upstream account after migrating tenants that rely on it.
4. Document the change in the changelog and deployment checklist.

This pass intentionally does not alter authentication or authorization logic.

## Proposed (not executed) delivery-channel rename

If a future release needs the public `satisfecho_delivery` value renamed:

1. Add a new channel value (`tera_delivery`) while accepting both on read/write.
2. Dual-write or backfill rows (`UPDATE orders SET order_channel='tera_delivery'
   WHERE order_channel='satisfecho_delivery'`) in a transaction with a verified
   backup.
3. Update API schemas, frontend models, translations, and filters; keep URL
   aliases for `/satisfecho-delivery` routes.
4. Keep the old translation key and slug as fallbacks; add redirects if the slug
   changes.
5. Remove the old value only after a deprecation window and a rollback-capable
   release.

Do not perform this rename without a database backup and an integration test on a
copy of production data. `scripts/migrate-demo-to-postgres.sh` and
`back/app/schemas.py` reference these contracts as well.

## Compatibility verification checklist

- [x] `grep` confirms no API route, enum value, session marker, translation key,
      or migration was renamed in this pass.
- [x] Frontend production build compiles against the unchanged API interfaces.
- [ ] Backend test suite (requires Python + PostgreSQL/Redis; not available in the
      audit environment).
- [ ] End-to-end delivery, support-access, and wallet tests on a running stack.
- [ ] Deployment smoke test with the Tera configuration applied.
