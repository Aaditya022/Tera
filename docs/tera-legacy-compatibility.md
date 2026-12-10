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
| `noreply@satisfecho.de` (retired sender) | rejection denylist and security tests only | No longer a default or fallback. `EMAIL_FROM` defaults to empty; startup and send-time guards reject this address in every environment |
| `satisfecho-delivery` feature demo route | Angular route/feature data | Compatibility with existing links/tests |

## Legal, historical, and attribution content (preserve)

- `LICENSE` and copyright notices; upstream project name and authors.
- `CHANGELOG.md` history and release notes.
- `README.md` upstream attribution and badges that describe the original project.
- `docs/` historical audits, deployment reports, CI runbooks, manual operator
  notes, and upstream issue/MR links.
- Upstream attribution in active copy (About, footer, open-source feature) and the
  README. Active TOS/privacy text no longer names the upstream operator or domain;
  it is operator-neutral Tera copy. A deployment must still have the resulting
  legal text reviewed and supply its own entity/contact details.
- Upstream marketing content (`front/sites/**`, `config/marketing-sites.json`) is
  inert in Tera: it is no longer copied, mounted, or served by any build or
  deployment. Marketing/deploy scripts are archived behind
  `ALLOW_ARCHIVED_UPSTREAM_TOOLS=1` and related docs are historical. The
  deployment smoke script is now `test-deployment-smoke.mjs` and defaults to
  loopback. `test-support-access.mjs` reads the deployment `SUPPORT_EMAIL`
  instead of a hardcoded identity.

## Support access (resolved in Phase 2)

The hardcoded `support@satisfecho.de` helper constant and translations are gone.
`SUPPORT_EMAIL` is an optional server setting; `/public/support-contact` exposes it
to the staff Users page, which pre-fills that mailbox only when configured and
otherwise hides the "Add support access" action. Authentication and authorization
are unchanged: the account is still created by an owner/admin through normal user
management, with no backend auth bypass.

Existing installations may still have a user row with the old address. Phase 2
does not delete, rename, or lock out any account. Operators should review that
account, rotate its password, and disable/remove it when migrating away from the
upstream support identity. No migration is required for data compatibility.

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
      audit environment). The standalone destination-policy tests
      (`back/tests/test_deployment_destinations.py`, 3 tests) do pass.
- [ ] End-to-end delivery, support-access, and wallet tests on a running stack.
- [x] `EMAIL_FROM`/support-identity rejection rules are covered by
      `back/tests/test_email_from_production.py`; full execution remains blocked
      here, so deployment must re-run it.
- [ ] Deployment smoke test with the Tera configuration applied
      (`npm run test:deployment-smoke --prefix front`, explicit `BASE_URL`).
- [x] `scripts/check-legacy-destinations.py` passes over 555 deployable files.
