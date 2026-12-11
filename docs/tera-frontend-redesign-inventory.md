# Tera frontend redesign inventory

Date: 2026-12-10
Scope: static inventory of the Angular frontend in `front/` for the Tera redesign.
Method: repository scan of `front/src`, `front/public/i18n`, `front/scripts`, and
`front/package.json`; no live stack was required. This document describes the
current UI surface and dependencies only. It does not change application behavior.

## Architecture snapshot

| Item | Current state |
| --- | --- |
| Framework | Angular 21.0.8, standalone components, signals, new control flow (`@if`/`@for`) |
| Rendering | Angular SSR (`@angular/ssr` 21.0.6) with Express 5 server bundle |
| Styling | Global SCSS tokens plus component SCSS; no Tailwind or component library |
| i18n | `@ngx-translate/core` 16, 10 locales (`ar, bg, ca, de, en, es, fr, hi, ur, zh-CN`), 3,298 keys in `en.json`; RTL for `ar` and `ur` |
| Data | `HttpClient` through `ApiService`; WebSocket notifications for live operational screens |
| Grids | AG Grid 35 in reports and data-heavy views |
| Other UI libraries | `angularx-qrcode`, `html5-qrcode`, `qrcode` |
| Source size | 204 tracked files under `front/src`; 88 components, 67 route definitions (+7 inventory child routes), 12 services, 10 guards |
| Templates | 75 components with inline templates; 13 with external `templateUrl` |
| Styles | 63 components with inline `styles`; 26 with `styleUrl`; 37 SCSS files; ~11,263 SCSS lines |
| Tests | 3 Jasmine specs (18 specs pass); 69 `test-*.mjs` Puppeteer/Node scripts in `front/scripts` |

## Route and page map

All component paths below are relative to `front/src/app/`.

### Public marketing and legal

| Route | Component | Access | Notes |
| --- | --- | --- | --- |
| `/` | `landing/landing.component.ts` | Public | Tera marketing, demo tenant block, QR demo, language picker |
| `/features` | `features/features.component.ts` | Public | Feature index |
| `/features/:slug` | `features/feature-detail.component.ts` | Public | Includes preserved `satisfecho-delivery` slug backed by Tera Delivery copy |
| `/pricing` | `pricing/pricing-page.component.ts` | Public | Plans and CTAs |
| `/about` | `about/about-page.component.ts` | Public | Attribution and open-source copy |
| `/manual-usuario` | `user-manual/user-manual-page.component.ts` | Public | Long-form manual |
| `/terms` | `legal/legal-document.component.ts` | Public | `data.legalDoc = terms` |
| `/privacy` | `legal/legal-document.component.ts` | Public | `data.legalDoc = privacy` |

### Authentication, onboarding, and account recovery

| Route | Component | Access | Notes |
| --- | --- | --- | --- |
| `/login` | `auth/login.component.ts` | Public | Staff login; Tera issues/contact links |
| `/register`, `/signup` | `auth/register.component.ts` | Public | Owner signup/onboarding |
| `/forgot-password` | `auth/forgot-password.component.ts` | Public | Staff and provider scope |
| `/reset-password` | `auth/reset-password.component.ts` | Public | Token flow |
| `/paywall` | `auth/paywall.component.ts` | Auth guard | Subscription gate |
| `/provider/login` | `provider/provider-login.component.ts` | Public | Provider portal |
| `/provider/register` | `provider/provider-register.component.ts` | Public | Provider signup |
| `/provider/forgot-password` | `auth/forgot-password.component.ts` | Public | `data.passwordResetScope = provider` |
| `/courier/login` | `courier/courier-login.component.ts` | Public | Courier portal |
| `/customer/login` | `customer/customer-login.component.ts` | Public | Guest customer account |
| `/customer/register` | `customer/customer-register.component.ts` | Public | Guest customer account |
| `/customer/verify-email` | `customer/customer-verify-email.component.ts` | Public | Email verification |
| `/platform/login` | `platform/platform-login.component.ts` | Public | Platform operator portal |

### Public guest and tenant surfaces

These pages must work without staff auth and often without a customer account. They
share tenant branding, language selection, and public link conventions.

| Route | Component | Access | Notes |
| --- | --- | --- | --- |
| `/menu/:token` | `menu/menu.component.ts` | Public | Table QR menu, cart, ordering, WebSocket updates |
| `/menu/:token/payment-success` | `menu/payment-success.component.ts` | Public | Payment return |
| `/display/:tableToken` | `customer-display/customer-display.component.ts` | Public | Second-screen live order summary |
| `/public-menu/:tenantId` | `public-menu/public-menu.component.ts` | Public | Tenant public menu |
| `/delivery/:tenantId` | `delivery/delivery-checkout.component.ts` | Public | Delivery checkout |
| `/delivery/:tenantId/payment-success` | `delivery/delivery-payment-success.component.ts` | Public | Delivery payment return |
| `/delivery/:tenantId/track` | `delivery/delivery-track.component.ts` | Public | Delivery tracking |
| `/book/:tenantId` | `book/book.component.ts` | Public | Reservation booking |
| `/:publicSlug/book` | `book/book.component.ts` | Public | Slug-first booking alias |
| `/waitlist/:tenantId` | `waitlist-public/waitlist-public.component.ts` | Public | Waiting list |
| `/feedback/:tenantId` | `feedback-public/feedback-public.component.ts` | Public | Guest feedback |
| `/loyalty` | `loyalty-public/loyalty-public.component.ts` | Public | Loyalty entry |
| `/loyalty/:tenantId` | `loyalty-public/loyalty-public.component.ts` | Public | Loyalty per tenant |
| `/loyalty/card/:memberToken` | `loyalty-public/loyalty-card-public.component.ts` | Public | Member card / wallet |
| `/orders` | `orders-public/orders-public.component.ts` | Public | Tenant ordering link list |
| `/reservation` | `reservation-view/reservation-view.component.ts` | Public | Reservation lookup/management |

### Protected portals

| Route | Component | Guard | Notes |
| --- | --- | --- | --- |
| `/provider` | `provider/provider-dashboard.component.ts` | `providerGuard` | Provider products/orders |
| `/courier` | `courier/courier-home.component.ts` | `courierGuard` | Courier job list |
| `/courier/orders/:id` | `courier/courier-order-detail.component.ts` | `courierGuard` | Courier job detail |
| `/customer` | `customer/customer-home.component.ts` | `customerGuard` | Customer order history |
| `/platform` | `platform/platform-dashboard.component.ts` | `platformGuard` | Tenant list/activity |
| `/platform/tenants/:tenantId` | `platform/platform-tenant-detail.component.ts` | `platformGuard` | Tenant detail |

### Staff operations

| Route | Component | Guards | Notes |
| --- | --- | --- | --- |
| `/dashboard` | `dashboard/dashboard.component.ts` | `authGuard` | Staff landing |
| `/my-shift` | `my-shift/my-shift.component.ts` | `authGuard` | Clock-in/out and shift |
| `/talk` | `talk/talk.component.ts` | `authGuard` | Voice/text navigation demo, no mutations |
| `/staff/orders` | `orders/orders.component.ts` | `authGuard`, `orderAccessGuard` | Core POS order management, WebSocket |
| `/tables` | `tables/tables.component.ts` | `authGuard`, `uiModuleGuard('tables')`, `tableAccessGuard` | Table list/actions |
| `/tables/canvas` | `tables/tables-canvas.component.ts` | same + `tablesCanvasCanDeactivate` | Floor-plan canvas |
| `/customers` | `customers/customers.component.ts` | `authGuard`, `orderAccessGuard` | Factura CRM |
| `/kitchen` | `kitchen-display/kitchen-display.component.ts` | `authGuard`, `uiModuleGuard('kitchen_bar')`, `orderAccessGuard` | `data.view = kitchen`, WebSocket |
| `/bar` | `kitchen-display/kitchen-display.component.ts` | same | `data.view = bar`, WebSocket |
| `/reservations` | `reservations/reservations.component.ts` | `authGuard`, `uiModuleGuard('reservations')`, `reservationAccessGuard` | Diary, WebSocket |
| `/guest-feedback` | `guest-feedback/guest-feedback.component.ts` | same reservation guards | Feedback review/QR printing |
| `/catalog-inventory` | `catalog-inventory-hub/catalog-inventory-hub.component.ts` | `authGuard` | Catalog/inventory entry hub |
| `/products` | `products/products.component.ts` | `authGuard` | Products, categories, bulk import, pricing helper |
| `/catalog` | `catalog/catalog.component.ts` | `authGuard`, `uiModuleGuard('providers')` | Provider catalog |
| `/working-plan` | `working-plan/working-plan.component.ts` | `authGuard`, `uiModuleGuard('working_plan')`, `scheduleGuard`, redirect guard | View redirect |
| `/working-plan/:view` | `working-plan/working-plan.component.ts` | same minus redirect guard | Week/calendar |

### Admin, settings, reports, and inventory

| Route | Component | Guards | Notes |
| --- | --- | --- | --- |
| `/settings` | `settings/settings.component.ts` | `authGuard`, `adminGuard` | 21 sections; see below |
| `/users` | `users/users.component.ts` | `authGuard`, `adminGuard`, `uiModuleGuard('users')` | Staff and configurable support workflow |
| `/contracts` | `staff-contracts/staff-contracts.component.ts` | `authGuard`, `uiModuleGuard('contracts')`, `permissionGuard('staff_contract:read')` | Staff contracts |
| `/reports` | `reports/reports.component.ts` | `authGuard`, `adminGuard` | AG Grid sales/revenue reports |
| `/translations` | redirect to `/settings` | - | Legacy alias |
| `/inventory` | `inventory/inventory.routes.ts` | `authGuard`, `adminGuard`, `uiModuleGuard('inventory')` | Lazy child routes; bare path redirects to `/inventory/items` |
| `/inventory/items` | `inventory/inventory-items/inventory-items.component.ts` | inherited | Items |
| `/inventory/suppliers` | `inventory/suppliers/suppliers.component.ts` | inherited | Suppliers |
| `/inventory/warehouses` | `inventory/warehouses/warehouses.component.ts` | inherited | Warehouses |
| `/inventory/purchase-orders` | `inventory/purchase-orders/purchase-orders.component.ts` | inherited | Purchase orders |
| `/inventory/purchase-orders/:id` | `inventory/purchase-orders/purchase-order-detail.component.ts` | inherited | PO detail |
| `/inventory/stock` | `inventory/stock-dashboard/stock-dashboard.component.ts` | inherited | Stock |
| `/inventory/reports` | `inventory/reports/inventory-reports.component.ts` | inherited | Inventory reports |
| `**` | redirect to `/` | - | Fallback |

### Settings sections

`settings/settings.component.ts` is a 5,381-line shell with 21 sections selected by
query/hash and deep-link aliases:

`general`, `navigation`, `contact`, `hours`, `payments`, `delivery`, `email`,
`reservations`, `taxes`, `kitchen-stations`, `loyalty`, `printing`, `promos`,
`restaurant-group`, `social-posts`, `newsletter`, `contract-templates`,
`providers`, `translations`, `security`, `data-privacy`.

Aliases: `delivery-integrations` → `delivery`; `openinghours`/`opening-hours` →
`hours`. Public hash slugs are defined in `SETTINGS_SECTION_HASH`.

## Shared shell and components

| Component | Responsibility | Redesign relevance |
| --- | --- | --- |
| `shared/sidebar.component.ts` | Staff app shell: mobile header, desktop sidebar, four collapsible nav groups, offline banner, user footer, changelog trigger | Highest-traffic shell; inline template, 602-line SCSS, permission/module gating |
| `shared/staff-pos-toolbar.component.ts` | Orders/Tables switcher, sidebar collapse, fullscreen controls | Used on POS-heavy pages; preserve `data-testid` hooks |
| `shared/public-guest-header.component.ts` | Sticky tenant header: logo/name, six guest links, language picker, contrast-aware ink | Shared by public guest pages; tenant color overrides |
| `shared/landing-site-footer.component.ts` | Marketing footer and bottom CTA | Shared by landing/features; Tera links and attribution |
| `shared/language-picker.component.ts` | 10-language selector | Present in marketing, staff, and guest shells |
| `shared/changelog-modal.component.ts` | Version/changelog modal | Triggered from sidebar |
| `shared/confirmation-modal.component.ts` | Generic confirm dialog | Destructive actions |
| `shared/legal-links.component.ts` | Terms/privacy links | Auth and public pages |
| `shared/public-guest-sales-ctas.component.ts` | Guest upsell CTAs | Menu/delivery surfaces |
| `shared/reservation-week-slot-grid.component.ts` | Reservation availability grid | Booking and reservations |
| `shared/focus-first-input.directive.ts` | Focus first form control in modals | Accessibility helper |

## Visual system and tokens

Global tokens live in `front/src/styles.scss`:

| Group | Tokens |
| --- | --- |
| Palette | `--color-bg #FAF9F7`, `--color-surface #FFFFFF`, `--color-primary #D35233`, `--color-on-primary #ffffff`, `--color-text #1C1917`, `--color-text-muted #78716C`, `--color-border #E7E5E4`, success `#16A34A`, warning `#F59E0B`, error `#DC2626` |
| Typography | `--font-sans: 'Inter', system-ui, -apple-system, sans-serif`; Google Fonts import |
| Shape | Radius `6px` / `10px` / `16px`; shadows `sm` / `md` / `lg` |
| Spacing | `4, 8, 12, 16, 24, 32, 48px` (`--space-1`…`--space-8`) |
| Layout | `.container` max 1200px; staff sidebar 240px desktop; mobile drawer |
| Utilities | Responsive visibility/grid/stack, table overflow, text truncation, RTL overrides |

Shared SCSS modules: `_layout`, `_buttons`, `_forms`, `_cards`, `_modals`, `_tables`,
`_utilities`, `_rtl`, `_breakpoints` under `front/src/styles/`.

Public guest pages use tenant branding: `PUBLIC_PRIMARY_COLOR_DEFAULT = #2563EB`
(blue CTA default) and WCAG-based foreground selection in
`shared/public-brand-colors.ts`; `--color-primary` can be overridden per tenant.
Marketing pages have their own dark landing/footer palette.

### Responsive behavior

Canonical mixins in `front/src/styles/_breakpoints.scss`:

- phone: max 599px
- tablet portrait: min 600px / max 899px
- tablet landscape: min 900px / max 1199px
- desktop: min 1200px
- phone landscape: min 500px
- additional 630px tablet buffer
- `breakpoint(desktop|tablet|mobile)` = 70em / 50em / 37.5em

The same scan found **42 distinct raw `@media` query strings and 87 total query
occurrences** across TS/SCSS/CSS, including 480, 640, 720, 768, 800, 860, 900, 959,
960, 1024, 1200, 1366, 1800, and 3300px, plus device-specific, dark-mode, print,
and reduced-motion queries. Consolidating these is a prerequisite for a coherent
redesign; do not remove existing behavior without visual regression coverage.

RTL support is global (`_rtl.scss`, `document.dir`) and includes sidebar, tables,
forms, icons, and phone/tablet behavior. Arabic and Urdu are RTL.

## Complexity hotspots

| Area | Evidence | Redesign risk |
| --- | --- | --- |
| Settings | `settings.component.ts` 5,381 lines; 21 sections; 10 child settings components | Very high; avoid a full rewrite in one pass |
| Orders POS | `orders.component.ts` 5,082 lines | Very high; core revenue flow, forms, WebSocket, offline queue |
| Tables | `tables-canvas.component.ts` 3,234; `tables.component.ts` 2,022 | High; drag/drop, deactivation guard, real-time |
| Working plan | `working-plan.component.ts` 1,976 | High; schedule grid, roles, notifications |
| Menu | `menu.component.ts` 1,870; `menu.component.html` 1,221; `menu.component.scss` 2,729 | Highest visual debt; public QR flow, cart, payments, WebSocket |
| Products | `products.component.ts` 1,564 | High; catalog, stock, imports, pricing helper |
| Kitchen/bar | `kitchen-display.component.ts` 1,207 | High; second-screen readability, real-time |
| Reservations | `reservations.component.ts` 1,202 | High; diary, public booking parity |
| Reports | `reports.component.html` 596; SCSS 770 | AG Grid theming and print/export behavior |
| Book/delivery | `book.component.scss` 711; checkout HTML 393 | Public conversion flows |

Largest external templates: menu (1,221), reports (596), book (417), delivery
checkout (393), loyalty public (254), feedback public (252). Largest component
styles: menu (2,729), reports (770), book (711), sidebar (602), products (423).

## State, API, realtime, and permission dependencies

### Services (`front/src/app/services/`)

| Service | Role |
| --- | --- |
| `api.service.ts` | Central HTTP API, current user/tenant, UI modules, WebSocket lifecycle |
| `permission.service.ts` | Mirrors backend RBAC; route and action visibility |
| `connectivity.service.ts` | Online/degraded/offline banner state |
| `offline-order-queue.service.ts` | Queues deferred cash/card intents; no PAN/CVV |
| `print-bridge.service.ts` | LAN print bridge integration |
| `audio.service.ts` | Staff alert sounds |
| `waiter-alert.service.ts` | Waiter notifications |
| `language.service.ts` | Locale selection, document lang/dir, storage |
| `seo.service.ts` | Runtime canonical/OG/Twitter metadata |
| `staff-layout.service.ts` | Sidebar collapsed/fullscreen/nav scroll persistence |
| `tables-area-preference.service.ts` | Tables list/canvas entry preference |
| `api-error-message.service.ts` | Normalizes API error messages |

### Realtime surfaces

WebSocket usage is present in `api.service.ts`, menu, orders, kitchen/bar,
reservations, and customer display. A redesign must preserve connection scope
(tenant/session), reconnect behavior, and live updates; visual changes must not
mount/unmount these subscriptions differently without testing.

### Guards

`auth.guard.ts`, `role.guard.ts` (`roleGuard`, `adminGuard`, `tableAccessGuard`,
`orderAccessGuard`, `scheduleGuard`, `workingPlanViewRedirectGuard`),
`ui-module.guard.ts`, `reservation-access.guard.ts`, `provider.guard.ts`,
`courier.guard.ts`, `customer.guard.ts`, `platform.guard.ts`,
`permission.guard.ts`, and `tables-canvas-deactivate.guard.ts`.

Roles: owner, admin, kitchen, bartender, waiter, receptionist, courier, provider,
platform_operator, plus end-user customers. Sidebar visibility is driven by
`PermissionService` plus per-tenant UI module flags
(`tables`, `kitchen_bar`, `reservations`, `working_plan`, `users`, `contracts`,
`inventory`, `providers`).

## Forms, modals, and interaction patterns

- Forms use Angular `FormsModule`/`ngModel` extensively, plus reactive patterns in
  complex flows; no shared form framework.
- Modal patterns: inline overlays plus `confirmation-modal` and
  `changelog-modal`; `FocusFirstInputDirective` handles initial focus.
- Validation styles and messages are centralized in `_forms.scss` and
  `api-error-message.service.ts`; auth uses `shared/contact-validators.ts`.
- Test hooks rely heavily on `data-testid` (sidebar, staff toolbar, guest header,
  settings, landing, users). Preserve these during redesign unless scripts are
  updated deliberately.

## Accessibility baseline

Current code shows semantic tables/forms and targeted ARIA, including
`aria-expanded`/`aria-controls` on sidebar groups, `role="toolbar"` and
`aria-pressed` on the staff toolbar, labeled guest navigation, modal focus
management, and a reduced-motion query. There is no automated accessibility test
suite. The redesign should add keyboard, focus-visible, contrast, zoom/reflow, RTL,
and screen-reader checks, especially for POS, kitchen, menu, booking, and checkout.

## Public and marketing constraints

- Public guest pages are tenant-branded; do not hardcode the Tera palette over
  tenant colors. Preserve `resolvePublicPrimaryColor`, contrast selection, and
  dark/light ink behavior.
- Legal copy is operator-neutral in Tera i18n; keep upstream attribution in About,
  footer, and open-source copy.
- The `satisfecho-delivery` feature slug, routes, persistence values, and
  translation keys must remain stable even if labels become Tera Delivery.
- Marketing uses deployment placeholders (`https://your-domain.tld`) in
  robots/sitemap and runtime origin metadata. Do not introduce a fabricated Tera
  domain.

## Recommended redesign sequence

1. Run the stack and capture baseline screenshots (marketing, auth, dashboard,
   orders, tables, menu, kitchen, booking, delivery, settings, reports) at phone,
   tablet, and desktop widths, including RTL.
2. Consolidate design tokens and breakpoints; map existing media queries to the
   canonical scale and define typography, density, focus, and motion standards.
3. Redesign the shared shell (`sidebar`, mobile header, staff toolbar, guest
   header, footer) before page-level work.
4. Redesign high-revenue flows in order: orders, tables/canvas, menu, kitchen/bar,
   reservations/working plan.
5. Split settings into manageable sections without changing deep links or
   permission gates; redesign settings navigation and forms incrementally.
6. Refresh public guest surfaces with tenant theming, conversion clarity, and
   accessibility; then portals and marketing.
7. Retire inline templates/styles only after visual and E2E coverage exists. Prefer
   extracting shared primitives over rewriting 5,000-line components.

## Verification guardrails for the redesign

- `npm run build` must remain clean (existing NG8107, menu SCSS budget, and
  CommonJS warnings are pre-existing).
- `npm test -- --watch=false --browsers=ChromeHeadless` currently passes 18/18;
  keep it green.
- Update affected Puppeteer scripts when changing `data-testid`, route labels, or
  link targets; 69 scripts depend on the current DOM and copy.
- Preserve route paths, guards, WebSocket subscriptions, persisted IDs, tenant
  branding, i18n keys, and offline/print behavior.
- Re-run visual checks at 360/390px, 768px, 1024px, and 1440px, plus RTL and
  reduced-motion modes.

## Open questions

- Should Tera have its own production domain and support mailbox before the
  redesign ships? Currently placeholders/env configuration are required.
- Which surfaces are in scope for the redesign versus rebrand-only (marketing
  microsites and upstream runbooks are preserved)?
- Is a component library or design-token pipeline acceptable, or should the
  redesign stay dependency-light on the existing SCSS system?
- How will AG Grid reports, print layouts, and kitchen/bar second-screen displays
  be visually tested?
