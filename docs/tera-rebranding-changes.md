# Tera rebranding changes (2026-12 pass)

Display-only rebrand completion. Internal contracts, database schema, migrations,
routes, and business logic are unchanged. This document lists the significant
modifications in this pass; the earlier pass is recorded in
[`tera-rebrand.md`](tera-rebrand.md).

## Central branding configuration

| File | Change | Reason |
| --- | --- | --- |
| `front/src/app/shared/branding.ts` (new) | Exports `TERA_BRANDING` (product name, display name, repository, issues, discussions, docs base) and `teraDocUrl()` | Single source for active Tera branding and links instead of scattered literals |
