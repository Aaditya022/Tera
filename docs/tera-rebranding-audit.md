# Tera rebranding audit (2026-12)

Scope: every tracked file in this repository (1,304 files at audit time), with a
case-insensitive search for `Satisfecho`, `satisfactho`, `satisfacto`, `satisfecho.de`,
`satisfecho/pos`, `support@satisfecho.de`, `noreply@satisfecho.de`, `Amvara`,
`amvara9`, `POS2`, `Gustazo`, `satisfecho_delivery`,
`public_satisfecho_delivery`, `PUBLIC_SATISFECHO_DELIVERY_SESSION_ID`, and
`SatisfechoTSEStub1`, including underscore, hyphen, camelCase, PascalCase, and
uppercase-constant variants.

This audit supersedes the "deferred" section of the earlier
[`tera-branding-audit.md`](tera-branding-audit.md) (2026-11-24), which was
produced while a live demo stack was running and intentionally limited itself to
safe display changes. The machine-readable ledger for the Phase 1 tree is
[`tera-rebranding-inventory.tsv`](tera-rebranding-inventory.tsv). Phase 2 deltas
(support identity, mail-sender guards, legal copy) are recorded in
[`tera-rebranding-changes.md`](tera-rebranding-changes.md); the ledger itself is a
Phase 1 snapshot and was not regenerated line-by-line. Phase 3 removes the
remaining active upstream destinations and is recorded in
[`tera-legacy-infrastructure-elimination.md`](tera-legacy-infrastructure-elimination.md).

## Reference counts (Phase 1 snapshot)

Occurrence counts exclude the two inventory ledgers themselves (they are metadata
about matches, not product references) and use the tracked working tree.

| Family | Before this pass | After this pass | Files before | Files after |
| --- | --- | --- | --- | --- |
| `satisfecho` (case-insensitive) | 837 | 652 | 137 | 83 |
| `amvara` (case-insensitive) | 155 | 155 | 64 | 64 |
| `pos2` (standalone token) | 28 | 28 | 14 | 14 |
| `gustazo` (case-insensitive) | 23 | 23 | 4 | 4 |

The `satisfecho` reduction comes from closing the display-layer gaps that the
earlier pass deferred: static SEO shell, GitHub/support/docs links, delivery
display strings, import user agents, wallet icon URL, and generic test/automation
defaults. Remaining matches are concentrated in legal attribution, historical
changelogs, upstream runbooks, persisted contract identifiers, test fixtures, and
third-party marketing content.

## Classification and decisions

Categories follow the task classification. Decisions: **replaced**, **preserved**,
or **flagged** (retained in code but required to be overridden in deployment).

| # | Class | Examples in this tree | Decision |
| --- | --- | --- | --- |
| A | User-facing branding | Landing/hero copy, page titles, sidebar, delivery labels, promo channel label, printed "Tera Delivery" label, support-access copy | Replaced where it is Tera branding; preserved where it names the actual upstream support identity |
| B | SEO / public metadata | `front/src/index.html`, `robots.txt`, `sitemap.xml`, `seo.service.ts`, OG/Twitter tags | Replaced hardcoded `satisfecho.de` with runtime origin or documented `https://your-domain.tld` placeholder |
| C | Operational configuration | GitHub links, docs links, import user agents, print-agent identity, test-script defaults, `EMAIL_FROM` fallback, wallet logo URL | Replaced with verified `Aaditya022/Tera` targets, local defaults, or configurable/flagged values |
| D | Internal identifiers | `isSatisfechoDelivery`, `PublicSatisfechoDeliveryConfig`, `create_satisfecho_delivery_order`, module docstrings | Preserved; renaming adds risk without user-visible benefit. Comments renamed to "Tera Delivery" |
| E | Functional contracts | `satisfecho_delivery` enum/DB values, `/public/tenants/{id}/satisfecho-delivery*`, `/orders/satisfecho-delivery`, session marker, translation keys, feature slug, migration names, POS2 network/volume, TSE stub token | Preserved; see [`tera-legacy-compatibility.md`](tera-legacy-compatibility.md) |
| F | Legal / historical | `LICENSE`, copyright notices, upstream attribution, `CHANGELOG.md`, upstream runbooks, upstream issue links, historical audits | Preserved. TOS/privacy translations that name the upstream operator were not relabelled as Tera legal promises |

Additional preserved classes:

- **Third-party content:** `front/sites/**` and `config/marketing-sites.json`
  contain separate upstream restaurant microsites and repository mappings. They
  are not Tera branding and are left unchanged.
- **Demo data:** `Gustazo` fixtures and `POS2`-named infrastructure remain data /
  deployment identifiers.

## Gaps closed in this pass

1. **Static SEO shell** no longer advertises `satisfecho.de` as canonical:
   `index.html` uses origin-relative fallbacks, `seo.service.ts` derives canonical
   and OG URLs from `window.location.origin`, and `robots.txt` / `sitemap.xml`
   carry an explicit `https://your-domain.tld` deployment placeholder.
2. **Operational links** in About, Dashboard, Pricing, provider auth, footer,
   Settings docs, invoice OSS notice, and staff login now target
   `https://github.com/Aaditya022/Tera` (docs use `blob/main`, not upstream
   `blob/master`).
3. **Central branding module** `front/src/app/shared/branding.ts` now owns product
   name, repository, issues, discussions, and documentation URLs.
4. **Backend display strings:** "Satisfecho Delivery" became "Tera Delivery" in
   API summaries, validation messages, seed output, and print labels; the enum and
   routes were not touched.
5. **Operational identity:** import/seed `User-Agent` URLs, print-agent identity,
   mail-wallet logo, SMTP/CORS example domains, and generic Puppeteer base URLs no
   longer point at the original project's infrastructure.
6. **Agent instructions:** `AGENTS.md` now names the Tera remote and `main` branch
   policy so future automation does not push to the upstream repository.

## Phase 2 closure (2026-12-10)

Phase 1 left the upstream support identity and sender fallback deployable. Phase 2
closes the support and mail-branding gaps:

- The hardcoded frontend support account is removed. `SUPPORT_EMAIL` is optional;
  when empty, the Users page hides the support-access workflow. The backend exposes
  only the deliberately configured value through the public, rate-limited
  `/public/support-contact` endpoint.
- Production startup rejects `EMAIL_FROM` on the upstream domain when SMTP is
  configured, rejects upstream or malformed `SUPPORT_EMAIL`, and runtime email
  sending refuses upstream senders. Phase 3 removes the local/test fallback
  entirely: `EMAIL_FROM` defaults to empty and mail is disabled until a valid
  sender is configured.
- Terms and privacy copy in all 10 locales is operator-neutral Tera copy. Upstream
  attribution remains in About, footer, open-source copy, LICENSE, and history.
- The feature-detail seed script no longer writes the old Amvara support line, and
  `.env.example` uses an operator-owned provider test address placeholder.
- Static scans also leave the new public endpoint and test-like upstream addresses
  in `back/tests/**` unchanged: those are fixtures, not production identity.

## Phase 3 closure (2026-12-11)

Phase 3 eliminates active upstream infrastructure instead of only relabelling it:

- `EMAIL_FROM` has no default in any environment. Startup and send-time guards
  reject unset, malformed, list/display-name, and retired senders. SMTP being
  unconfigured disables mail; it never selects an upstream sender.
- Tenant SMTP hosts and senders, newsletter links, payment return URLs, tenant
  public URLs, and operator URL settings reject retired destinations.
- Upstream marketing-site synchronization was removed from the frontend
  entrypoint, Docker builds, nginx, Compose, Angular assets, and Zerops. No build
  or deployment fetches upstream repositories or artifacts.
- Sitemap generation moved out of tracked public assets. A build-time publisher
  writes `sitemap.xml` and the robots sitemap line only when
  `PUBLIC_APP_BASE_URL` is configured and non-retired.
- Upstream operator scripts are archived behind `ALLOW_ARCHIVED_UPSTREAM_TOOLS=1`
  and the deployment smoke test was renamed and retargeted to loopback.
- `scripts/check-legacy-destinations.py` guards 555 deployable files, decoding
  URL/base64 obfuscation and requiring the guard on archived tools.

See [`tera-legacy-infrastructure-elimination.md`](tera-legacy-infrastructure-elimination.md)
for the full matrix, retained identifiers, and operator remediation steps.

## Risks and controls

| Risk | Control |
| --- | --- |
| Breaking persisted delivery orders by renaming the enum | Enum, routes, session marker, and migration history untouched |
| Breaking tenant login or support access | Support access is now configuration-driven (`SUPPORT_EMAIL`); production rejects upstream support identities and hides the action when unset |
| Misrepresenting authorship or legal promises | Attribution, LICENSE, and history preserved; legal translations rewritten as operator-neutral Tera copy |
| Fabricated production URLs | No Tera domain invented; sitemap/robots publish only from a validated non-retired origin |
| SEO regression | Origin-relative canonical/OG fallbacks; runtime service sets absolute URLs; sitemap routes preserved by template |
| Retired destination reintroduced | `scripts/check-legacy-destinations.py` scans 555 deployable files; archived tools must carry the guard |
| Frontend regression | Production Angular build and 21/21 Jasmine specs pass after Phase 3 |
| Backend regression | No business logic or schema changed; backend tests not executable in this environment (documented in the test report) |

## Unresolved items

- A verified Tera production domain and sender mailbox do not exist yet;
  `PUBLIC_APP_BASE_URL`, `EMAIL_FROM`, `SUPPORT_EMAIL`, `CORS_ORIGINS`, and legal
  URLs must be configured per deployment. Unset mail and sitemap settings disable
  those outputs rather than falling back upstream.
- Existing historical database users for an upstream support mailbox are not
  removed automatically. Operators should review, rotate, or disable them after
  configuring their own `SUPPORT_EMAIL`; the frontend no longer treats them
  specially. A read-only review query is in the Phase 3 document.
- Upstream-operated files (`docs/0001-ci-cd-amvara9.md`, `docs/0026-*`, deploy
  scripts, marketing automation) remain as historical/upstream tooling, are
  archived behind `ALLOW_ARCHIVED_UPSTREAM_TOOLS=1`, and must not be run against
  Tera infrastructure. `front/sites/**` is inert and no longer served.
