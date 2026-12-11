# Tera Public SEO

Short note for marketing / public surfaces of the Angular SPA (`front/`).

The document title, descriptions and local share image are branded Tera. Absolute
crawler URLs are derived from the runtime origin or from a validated
`PUBLIC_APP_BASE_URL`; no upstream website is used as a fallback. Do not bake a
temporary tunnel URL into crawler metadata. See [the branding audit](tera-branding-audit.md)
and [legacy infrastructure elimination](tera-legacy-infrastructure-elimination.md).

## What we ship

| Asset / behaviour | Location |
|-------------------|----------|
| Default document title, meta description, Open Graph / Twitter tags, canonical | `front/src/index.html` (static shell) |
| Per-route titles, descriptions, robots, canonical, OG updates | `front/src/app/services/seo.service.ts` (started from `App`) |
| Share image (1200×630) | `front/public/og-image.png` |
| Crawler rules | `front/public/robots.txt` |
| Marketing URL list | `front/scripts/sitemap.template.xml` (routes with a `your-domain.tld` placeholder) |
| Sitemap publisher | `front/scripts/publish-sitemap.mjs` (writes the build output only when `PUBLIC_APP_BASE_URL` is set and non-retired) |
| Prod nginx: serve robots/sitemap as real files (no SPA fallback) | `front/nginx.conf` |

English meta copy is intentional for crawlers; guest flows (`/book/:id`, `/delivery/:id`, etc.) still set their own document titles in-component.

Staff and auth shells get `noindex,nofollow` via the SEO service (and matching `Disallow` lines in `robots.txt`).

## Verify

After deploy (or locally with the front container):

```bash
curl -sI http://127.0.0.1:4202/robots.txt   # text/plain, not text/html
curl -sI http://127.0.0.1:4202/sitemap.xml  # 200 only when a public origin was configured at build time
curl -s http://127.0.0.1:4202/ | head -n 40 # title + meta description present
```

Run Chrome DevTools → Lighthouse → SEO (or PageSpeed Insights) on your deployed Tera origin and `/features`. Check the canonical and share-image URLs as well as the meta-description and robots.txt audits. With `PUBLIC_APP_BASE_URL` unset, the build intentionally publishes no sitemap.

Related issue: [#307](https://github.com/satisfecho/pos/issues/307).
