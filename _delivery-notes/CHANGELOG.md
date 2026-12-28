# Phase 1 + Phase 2A (compared with commit 343cfa9, "merged files")

## Phase 1
- app.js: now ends with the stat-counter code from counters.js (one trailing space removed).
- counters.js: deleted.
- index.html: removed the counters.js script tag; app.js?v=50 -> v=51.
- CLAUDE.md: new code map.

## Phase 2A
- style.css, panel.css: removed the three duplicated Readex Pro @font-face rules from each. The font was never rendered.
- account.html, admin.html, index.html, login.html, product.html: stylesheet ?v= bumped (style.css -> 53, panel.css -> 52).
- CLAUDE.md: added which font rule wins.

## Not changed
- No files in fonts/ were deleted.
- theme.css, the other JS files, Supabase queries and page logic.
