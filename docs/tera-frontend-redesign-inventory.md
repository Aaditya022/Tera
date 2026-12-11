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
