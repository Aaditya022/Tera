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
safe display changes. The machine-readable ledger for the current tree is
[`tera-rebranding-inventory.tsv`](tera-rebranding-inventory.tsv).

## Reference counts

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
