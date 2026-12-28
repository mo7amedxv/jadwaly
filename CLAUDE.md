# Jadwaly: code map

Static Arabic (RTL) site on GitHub Pages. No build step. Supabase back end.

## What each page loads (order matters)
| Page | CSS | JS |
|---|---|---|
| index.html | tokens, style, theme | theme.js (head); deferred: supabase, config, catalog, common, app, nav |
| product.html | tokens, style, product, theme | theme.js (head); supabase, config, catalog, common, product, nav (deferred) |
| login.html | tokens, style, theme | theme.js (head); supabase, config, catalog, common, inline |
| account.html, admin.html | tokens, panel, theme | theme.js (head); supabase, config, catalog, common, inline |

## Where things live
- `js/common.js`: `window.Jadwaly` (Supabase client, auth, product loading, card markup)
- `js/config.js`: keys and phone numbers. `js/catalog.js`: fallback products
- `app.js`: landing page only (catalog grids, sliders, header, WhatsApp button, stat counters)
- `theme.js`: despite the name, only the broken-image cover fallback
- `theme.css`: loaded last on every page and overrides the other stylesheets; check it before editing a style

## Rules
- After changing a CSS or JS file, bump its `?v=` in every HTML file that loads it.
- Some index.html logic is inline (service form tabs, footer year).
- Fonts: the last `!important` font rule in `theme.css` wins everywhere except SVG: `PoppinsLatin` (Latin letters), then `Cairo`. Editing earlier `font-family` rules has no visible effect.
