# Legacy infrastructure elimination (Phase 3, 2026-12-11)

Scope: remove every active runtime, build, deployment, SEO, redirect, email,
and automation dependency on the upstream Satisfecho/Amvara infrastructure. The
rebrand keeps data, API contracts, and fiscal integrations intact; it does not
invent a Tera domain, mailbox, or legal entity.

## Policy

- Retired destinations are `satisfecho.de` (and subdomains), `amvara.de` (and
  subdomains), the `amvara9` host, and upstream GitHub repositories used as
  synchronization targets.
- No runtime default may point at a retired destination. A missing operator value
  disables the feature (mail, sitemap) instead of falling back upstream.
- Required legal attribution, history, and persisted compatibility identifiers
  remain; they are never used as active destinations.
- Archived upstream operator tools may remain only behind an explicit guard and
  are never invoked by Tera builds or deployments.
