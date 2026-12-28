# Jadwaly Repository-Wide Unused File Audit

Audit date: 2026-12-28

Status update: this report was produced before the CSS consolidation pass. `cursor.css`, `motion.css`, and `variant-b.css` were subsequently merged into `theme.css` and removed from the repository. The original audit conclusions remain part of the historical evidence, but the consolidation status should be read from the current CSS loading and file structure.

Status update 2026-12-28: `flat.css` was subsequently merged into the end of `style.css`, so the CSS layer is now shared by the storefront, login, and product pages while account and admin remain isolated from those rules. `flat.css` was removed and no account/admin stylesheet loading changed.

## Scope and method

This is a read-only investigation of the local repository at `d:\jadwaly`. No file was deleted, renamed, moved, or rewritten. Git operations were read-only: repository status, branch, remotes, and tracked files were inspected. No commit, push, pull, merge, or remote modification was performed.

The repository was treated as a live static GitHub Pages project. The investigation included:

- All tracked and untracked files visible in the workspace
- Every HTML document
- Every CSS and JavaScript file
- All image, SVG, and WOFF2 assets
- README and project documentation
- HTML `<script>`, `<link>`, `src`, `href`, favicon, and Open Graph references
- CSS `url()` and `@font-face` references
- JavaScript imports, dynamic imports, template-generated assets, Supabase queries, storage uploads, fallback catalogs, and fetch-style data access
- GitHub Pages deployment assumptions
- Indirect asset paths built from variables and template literals

No live Supabase project was queried and no browser runtime or external service was used. This limitation is recorded below.

## Repository structure overview

The repository contains a static frontend with five HTML entry pages:

- `index.html`
- `product.html`
- `login.html`
- `account.html`
- `admin.html`

JavaScript is split between shared modules and page or feature scripts:

- Shared: `js/config.js`, `js/catalog.js`, `js/common.js`, `js/nav.js`
- Landing page: `app.js`, `counters.js`
- Product page: `product.js`
- Shared theme behavior: `theme.js`

CSS layers are loaded in order:

- `tokens.css`
- `style.css`
- `panel.css` or `product.css` where applicable
- `theme.css`

Assets are stored in:

- `imgs/`: 9 files
- `fonts/`: 18 files

There is no package manifest, build directory, lockfile, `.github` workflow, CNAME file, or `_config.yml`. GitHub Pages can therefore serve the repository files directly, subject to its branch and folder settings.

## A. Files confirmed safe to delete

| File | Type/purpose | Evidence of unused status | Dynamic/dependency investigation | Removal risk | Confidence |
| --- | --- | --- | --- | --- | --- |
| `motion.js` | JavaScript, page motion helper | This file has no text references anywhere in the repository and is not loaded by any HTML page. It is absent from inline scripts and there are no imports or dynamic imports for it. | Searched all HTML, CSS, JavaScript, and Markdown files. Searched the exact filename and `motion.js`; no match was found. It also does not appear in README as an actual loaded file. | None established in the repository. It could only affect behavior if a future external page loads it explicitly or if deployment tooling outside this repository references it. | High |
| `imgs/shiama.avif` | Image asset | No reference to `shiama.avif`, `shiama`, or `imgs/` usage for this file exists in any HTML, CSS, JavaScript, or Markdown file. | Searched the entire repository text, including dynamic JavaScript strings and CSS. No indirect path or generated reference was found. | Removing it should not affect any currently rendered page or JavaScript fallback in this repository. It could affect a future or externally bookmarked resource that linked to it directly. | High |

No deletion is recommended from the HTML, core JavaScript, CSS, other image, or current font sets without further approval.

## B. Potentially removable - needs verification

| File | Type/purpose | Evidence of uncertain status | Why verification is needed | What could break | Confidence |
| --- | --- | --- | --- | --- | --- |
| `fonts/readex-pro-v27-arabic-regular.woff2` | WOFF2, Readex Pro Arabic regular 400 | Declared in `style.css` and `panel.css`, but those declarations may be overridden by later `theme.css` rules. `theme.css` declares and applies Cairo, Poppins, JD Text, and JD Display families, and no runtime class or element was found relying on Readex after the cascade. | A browser/font test is needed to determine whether this file is actually requested. The file could still be used as a fallback if no higher-priority family is available or if the page is rendered outside the current cascade. | Visual typography could regress on pages that use the Readex family or if a legacy CSS layer becomes active. | Medium |
| `fonts/readex-pro-v27-arabic-500.woff2` | WOFF2, Readex Pro Arabic medium 500 | The same situation as the regular weight: declared in `style.css` and `panel.css`, but later theme rules cover body text and headings. | Font loading is conditional on actual family and weight usage. A font request in the browser must be confirmed. | Missing weight can trigger synthetic bold/medium rendering or change UI appearance. | Medium |
| `fonts/readex-pro-v27-arabic-600.woff2` | WOFF2, Readex Pro Arabic semi-bold 600 | The same situation as the other Readex weights. | The browser should verify whether 600 is selected anywhere. | Missing weight can trigger synthetic bold rendering or change UI appearance. | Medium |

The exact 600-weight filename is:

- `fonts/readex-pro-v27-arabic-600.woff2`

This file is not safe to delete from the static repository without a real browser font-load check.

## C. Must keep

### HTML entry pages

- `index.html` - Main storefront, catalog, navigation, FAQ, registration/service prompts, social metadata, and landing-page scripts.
- `product.html` - Product detail-page shell and shared navigation.
- `login.html` - Supabase sign-in/sign-up flow.
- `account.html` - Customer order, payment, delivery-link, and account flow.
- `admin.html` - Protected UI for order management, product administration, customer management, and image/delivery-link administration.

### JavaScript

- `app.js` - Required by `index.html`; renders the Supabase/fallback catalog, initializes sliders, updates the header, and creates the floating WhatsApp action.
- `counters.js` - Required by `index.html`; animates homepage counters.
- `product.js` - Required by `product.html`; resolves product URLs and renders the product/detail/related sections.
- `theme.js` - Required by all five HTML pages; supplies fallback cover images for failed product images.
- `js/config.js` - Required for Supabase URL/key, WhatsApp, payment, and email-domain configuration.
- `js/catalog.js` - Required fallback catalog for Supabase outages or missing configuration.
- `js/common.js` - Core Supabase/auth/catalog/card helper module loaded by all data-enabled pages.
- `js/nav.js` - Mobile navigation loaded by `index.html` and `product.html`; also described by the README for shared navigation.

### CSS

- `style.css` - Core landing/login/product styling and Readex declarations.
- `tokens.css` - Shared color and design tokens loaded on all pages.
- `panel.css` - Required styling for account and admin pages.
- `product.css` - Required styling for `product.html`.
- `theme.css` - The final theme layer loaded on every page; also defines the active Cairo/Poppins/JD font families.

### Images

- `imgs/logo.avif` - Directly referenced from every HTML entry page and README.
- `imgs/fav.avif` - Favicon on every HTML entry page.
- `imgs/hero-img.avif` - Directly used by `index.html`.
- `imgs/login-image.avif` - Referenced from both `style.css` and `theme.css`.
- `imgs/mohamed.avif` - Directly used in the developer/maker section of `index.html`.
- `imgs/og-image.png` - Directly used as the social preview in `index.html` metadata and README.
- `imgs/cover-pdf.svg` - Used explicitly by `js/catalog.js`, dynamic database fallback logic, and image-error fallback behavior.
- `imgs/cover-course.svg` - Used explicitly by `js/catalog.js`, dynamic database fallback logic, and image-error fallback behavior.

### Fonts

The following 15 font files are referenced by `theme.css` and are required to preserve the current typography:

- `fonts/alexandria-arabic-600-normal.woff2`
- `fonts/alexandria-arabic-700-normal.woff2`
- `fonts/alexandria-latin-600-normal.woff2`
- `fonts/alexandria-latin-700-normal.woff2`
- `fonts/cairo-arabic-wght-normal.woff2`
- `fonts/cairo-latin-wght-normal.woff2`
- `fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2`
- `fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2`
- `fonts/ibm-plex-sans-arabic-arabic-600-normal.woff2`
- `fonts/ibm-plex-sans-arabic-latin-400-normal.woff2`
- `fonts/ibm-plex-sans-arabic-latin-500-normal.woff2`
- `fonts/ibm-plex-sans-arabic-latin-600-normal.woff2`
- `fonts/poppins-latin-500-normal.woff2`
- `fonts/poppins-latin-600-normal.woff2`
- `fonts/poppins-latin-700-normal.woff2`

The Poppins faces are applied at the end of `theme.css` to body text and Latin characters, with Cairo and Poppins as the fallback order. These files must therefore be retained unless typography is intentionally redesigned.

### Documentation and external/deployment dependencies

- `README.md` - Project documentation and operational deployment/configuration reference. It must be kept even though several historical implementation descriptions are stale.

The live project also depends on external resources that are not repository files:

- Supabase CDN: `https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2`
- Supabase project URL and anonymous/publishable key in `js/config.js`
- Supabase tables `profiles`, `products`, `product_secrets`, and `orders`
- Supabase Storage bucket `product-images`
- Supabase Auth
- WhatsApp integration
- Vodafone Cash payment number
- GitHub Pages hosting
- Database-hosted product images and delivery URLs
- External product image URLs entered by the admin
- External delivery URLs entered by the admin

None of these external dependencies should be removed or replaced based on repository text search alone.

## Supabase and dynamic reference findings

The following dynamic paths and external dependencies were investigated:

- `js/common.js` fetches active rows from `products` in Supabase.
- Missing database images use `imgs/cover-${pdf/course}.svg`.
- `js/catalog.js` defines a fallback catalog with explicit PDF and course cover paths.
- `theme.js` watches image errors and substitutes PDF or course cover SVGs based on surrounding text.
- `product.js` reads `id` or `n` query parameters and creates product links, image paths, and related-product links dynamically.
- `account.html` reads `product_secrets.delivery_url` and only opens verified `http://` or `https://` URLs.
- `admin.html` uploads product files to the `product-images` Supabase Storage bucket and stores public image URLs.
- Supabase-hosted product images are database values, not fixed repository assets.
- WhatsApp links are constructed through `js/config.js` and also hard-coded in HTML.
- Supabase authentication and profile/admin checks are browser-based and require the live backend configuration.

Any database-hosted image or delivery URL that is not present in the repository is external and cannot be treated as an unused local file.

## Reference findings for additional files

No suspicious local file was found outside `motion.js`, `imgs/shiama.avif`, and the Readex font set.

### `motion.js`

- Searched exact filename across HTML, CSS, JavaScript, and Markdown: no match.
- Searched for imports and dynamic imports: none.
- Page load chain in every HTML file was inspected: it is not loaded.
- It is not needed for `motion.css`, which operates independently in CSS.

### `imgs/shiama.avif`

- Searched exact filename and stem across HTML, CSS, JavaScript, and Markdown: no match.
- Searched CSS `url()` and HTML `src`/`href`: no match.
- Searched JavaScript template strings and image fallback logic: no match.
- No dynamic path is capable of generating this specific asset name.

### Readex font set

- All three exact filenames appear in direct `@font-face` declarations.
- Those declarations exist in `style.css` and `panel.css`.
- `theme.css` is loaded after those files on all pages and overrides the body font to Poppins/Cairo.
- No browser network/request evidence is available in this local, static audit.
- The files are therefore potentially removable, not confirmed safe.

## README accuracy limitations

`README.md` contains several stale references that must not be interpreted as proof of file existence:

- It mentions `cursor.js`.
- It mentions `ctxmenu.js`.
- It mentions fallback catalog files such as `pdf1.avif`, `pdf2.avif`, `pdf4.avif`, `pdf5.avif`, `course1.avif`, `course2.avif`, and `course5.avif`.

Those files or scripts do not exist in the repository. The actual fallback implementation uses `imgs/cover-pdf.svg` and `imgs/cover-course.svg`. This stale documentation does not make those missing files usable or justify deleting documentation; it does provide a reason to update README separately.

## Recommended deletion order

After explicit owner approval, remove files in this order:

1. `motion.js` - strongest evidence of complete unreferenced status.
2. `imgs/shiama.avif` - no direct or dynamic repository reference found.
3. Do not delete Readex fonts yet.

Before considering the Readex deletion, run the site in a browser for desktop and mobile, open every HTML entry page, and inspect network requests:

1. Confirm whether each Readex WOFF2 is requested.
2. Inspect computed font-family values.
3. Test account, admin, login, product, and homepage pages.
4. Disable cached results and test a clean first load.
5. Record the network evidence before approving removal.

## Limitations

- Live Supabase could not be audited: table policies, bucket objects, database-hosted product images, and current delivery URLs are outside the repository.
- No browser network waterfall or CSS font request could be recorded in this investigation.
- GitHub Pages branch/folder settings could not be verified from the repository alone.
- External URLs or direct asset links created outside the repository cannot be proven absent from bookmarks, search engines, CDNs, or external documentation.
- The README is stale in several places and is not reliable as a complete runtime dependency graph.
- No automated tests or CI configuration exists, so runtime confirmation must be performed manually.
- No repository file was removed or changed.
