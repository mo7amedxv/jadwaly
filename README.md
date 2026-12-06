<div align="center">

<br/>

<img src="imgs/logo.avif" alt="Jadwaly logo" height="72"/>

<br/><br/>

# Jadwaly — جدولي

**A storefront and order-management site for digital nursery-management files and training courses.**
Arabic (RTL) UI · static front end · Supabase back end

<br/>

[![Live site](https://img.shields.io/badge/live-mo7amedxv.github.io%2Fjadwaly-ff6b9d?style=flat-square&labelColor=1a1a2e)](https://mo7amedxv.github.io/jadwaly/)
![Static site](https://img.shields.io/badge/build-none%20(static)-555?style=flat-square&labelColor=1a1a2e)
![Vanilla JS](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black&labelColor=1a1a2e)
![Supabase](https://img.shields.io/badge/backend-Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white&labelColor=1a1a2e)
![GitHub Pages](https://img.shields.io/badge/hosting-GitHub%20Pages-181717?style=flat-square&logo=github&logoColor=white&labelColor=1a1a2e)

<br/>

<img src="imgs/og-image.png" alt="Jadwaly social preview image" width="640"/>

</div>

---

## Overview

Jadwaly sells PDF packs and courses to nursery owners and teachers. Customers browse the catalog, create an account with a phone number, place an order, pay manually through Vodafone Cash, and download the purchased file once an administrator confirms the payment.

The project is a **buildless static site**: plain HTML, CSS and JavaScript served as-is. All dynamic behavior (catalog, authentication, orders, admin tools) runs in the browser against a Supabase project. There is no application server in this repository.

The audience for this document is a developer taking over maintenance of the site.

## Features

**Storefront** (`index.html`, `product.html`)

- Product catalog in four sections — `pdf`, `course`, `school`, `extra` — loaded from Supabase, with a built-in fallback list in `js/catalog.js`.
- Product detail page driven by query string (`product.html?id=<uuid>`, or `?n=<name>` for fallback products), including related products.
- Price, struck-through previous price and computed saving.
- Horizontal sliders with controls, an auto-scrolling curricula marquee, count-up statistics and a scroll-driven "how it works" section.
- Loading intro shown once per browser session, custom cursor and context menu for pointer devices, floating WhatsApp button on small screens.

**Accounts** (`login.html`, `account.html`)

- Sign-up and sign-in with an Egyptian mobile number and a password.
- Order review and confirmation, order history with status (`pending`, `confirmed`, `rejected`), and a copy-to-clipboard payment number for pending paid orders.
- Confirmed orders expose an open/download button that reads the delivery URL from the database.

**Admin** (`admin.html`)

- Orders: filter by status, confirm, reject, return to pending, delete rejected orders. Summary counters and confirmed revenue.
- Products: create and edit products, upload an image to the `product-images` storage bucket, set the private delivery URL, toggle `active` and `featured`.
- Customers: read-only list of profiles.

**Front-end quality measures present in the code**: skip links, ARIA labels and live regions, focus trapping in the mobile menu and admin drawer, `prefers-reduced-motion` handling in scripts, self-hosted Arabic font with preloads, lazy-loaded images, and HTML escaping of database values before rendering (`Jadwaly.esc`). No accessibility audit or performance measurement is included in the repository.

## Technology stack

| Layer | Details |
| :-- | :-- |
| Markup / styles / scripts | HTML5, CSS3, vanilla JavaScript (no framework, no bundler, no `package.json`) |
| Back end | [Supabase](https://supabase.com) — Auth, Postgres tables, Storage — via `@supabase/supabase-js@2` loaded from jsDelivr |
| Icons | Font Awesome Free 6.5.1: inline SVG sprite in `index.html`; stylesheet from cdnjs in `product.html` |
| Typography | Readex Pro (Arabic subset, weights 400/500/600), self-hosted in `fonts/` as WOFF2 |
| Images | AVIF, plus one PNG for the social preview |
| Hosting | GitHub Pages (see [Deployment](#deployment)) |

## Project structure

```text
.
├── index.html            Landing page and catalog (sections: how, method, pdfs, courses, school, extra, services, faq, articles)
├── product.html          Product detail page shell
├── login.html            Sign-in / sign-up form
├── account.html          Customer orders and checkout confirmation
├── admin.html            Admin dashboard (orders, products, customers)
│
├── app.js                Landing-page behavior: catalog rendering, sliders, marquee, counters, floating WhatsApp button
├── product.js            Renders the product detail page from the loaded catalog
├── loader.js             One-time intro animation
├── motion.js             Scroll-reveal for cards
├── cursor.js             Custom cursor (fine-pointer devices only)
├── ctxmenu.js            Custom right-click menu
│
├── js/
│   ├── config.js         Runtime configuration (window.JADWALY_CONFIG)
│   ├── catalog.js        Fallback catalog (window.JADWALY_CATALOG)
│   ├── common.js         Shared API: Supabase client, auth, product loading, card markup (window.Jadwaly)
│   └── nav.js            Mobile navigation menu
│
├── style.css             Site-wide styles (landing, login, product pages)
├── panel.css             Styles for account.html and admin.html
├── product.css           Styles for product.html
├── loader.css            Intro animation styles
├── motion.css            Scroll-reveal styles
├── cursor.css            Custom cursor styles
│
├── fonts/                Readex Pro Arabic WOFF2 files
└── imgs/                 Logo, favicon, hero and login images, og-image.png
```

## Getting started

### Prerequisites

- Any static file server. No Node.js, package manager or build step is required.
- A Supabase project, if you want accounts, orders and the admin dashboard to work. Without one the site still renders the fallback catalog.

### Run locally

```bash
git clone https://github.com/mo7amedxv/jadwaly.git
cd jadwaly
python3 -m http.server 8000
```

Open `http://localhost:8000`. Python is only an example; any static server works. Serve over HTTP rather than opening the files with `file://`, since the pages load scripts and assets from relative URLs and a CDN.

## Configuration

All configuration lives in `js/config.js` and is exposed as `window.JADWALY_CONFIG`:

| Key | Purpose |
| :-- | :-- |
| `SUPABASE_URL` | Supabase project URL. |
| `SUPABASE_ANON_KEY` | Supabase publishable (anon) key. Never place a `service_role` key here. |
| `EMAIL_DOMAIN` | Domain appended to the phone number to form the internal auth email (`<phone>@<EMAIL_DOMAIN>`). Defaults to `jadwaly.app` in code. No mail is sent to it. |
| `WHATSAPP` | Number used for every `wa.me` link built through `Jadwaly.wa()`. |
| `PAY_NUMBER` | Vodafone Cash number shown to customers on pending paid orders. |

Behavior when Supabase is not configured (`Jadwaly.configured === false`): the catalog falls back to `js/catalog.js`, product purchase links open WhatsApp instead of the account flow, `account.html` shows a "system not configured" message, and `admin.html` reports the missing configuration.

Everything in `js/config.js` is served to the browser. Treat it as public.

## Implementation details

### Shared module

`js/common.js` must load after `js/config.js`, `js/catalog.js` and the Supabase CDN script. It exposes `window.Jadwaly` with the Supabase client (`sb`), formatting and escaping helpers, phone normalization and validation, auth wrappers, `loadProducts()` and `cardHTML()`. Every page that needs data includes the same script sequence:

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="js/config.js"></script>
<script src="js/catalog.js"></script>
<script src="js/common.js"></script>
```

### Authentication

Customers sign in with a phone number rather than an email. The number is normalized (Arabic-Indic digits converted, non-digits stripped), validated against `^01[0125]\d{8}$`, and mapped to the email `<phone>@<EMAIL_DOMAIN>` for Supabase email/password auth. The full name and phone are passed as sign-up metadata. Redirect after login is controlled by the `next` query parameter on `login.html`.

### Catalog loading

`loadProducts()` queries `products` for rows where `active = true`, ordered by `sort_order`. If the query fails, or returns no rows, it returns `window.JADWALY_CATALOG` instead. Database columns are mapped to a UI shape (`description → desc`, `was_price → was`, `image_url → img`). `details` and `features` are optional columns; when present they populate the product page.

### Order flow

```text
catalog card ──► account.html?buy=<product id> ──► "confirm order"
                                                       │  insert into orders (user_id, product_id)
                                                       ▼
                                           status = pending, payment number shown
                                                       │  customer pays via Vodafone Cash
                                                       ▼
                         admin.html: confirm / reject ──► status = confirmed | rejected
                                                       │
                                                       ▼
                         account.html: "open / download" reads product_secrets.delivery_url
```

Payment is not integrated. Confirmation is a manual administrator action.

### Backend schema (not in this repository)

The repository contains no SQL, migrations or policy definitions. From the queries in the client code, the Supabase project must provide:

| Object | Columns referenced by the client |
| :-- | :-- |
| `profiles` | `id`, `full_name`, `phone`, `is_admin`, `created_at` |
| `products` | `id`, `type`, `name`, `description`, `price`, `was_price`, `badge`, `featured`, `active`, `sort_order`, `image_url`; optional `details`, `features` |
| `product_secrets` | `product_id`, `delivery_url` |
| `orders` | `id`, `user_id`, `product_id`, `status`, `price`, `created_at` |
| Storage bucket `product-images` | Public read, used for admin image uploads |

Requires confirmation against the live project: how `profiles` rows are created at sign-up, how `orders.price` is populated (the client never sets it), the uniqueness constraint that makes duplicate orders return error code `23505`, and the Row Level Security policies.

### Security model

- The anon key is public by design. **Authorization must be enforced by Row Level Security in Supabase.** The `is_admin` check in `admin.html` only redirects the browser and is not a security boundary.
- `product_secrets.delivery_url` must only be readable by the purchasing user and by admins; this depends entirely on RLS, which is not versioned here.
- Delivery URLs entered in the admin form must start with `http(s)://`, and the account page re-checks this before opening.

## Deployment

The site is served from GitHub Pages at `https://mo7amedxv.github.io/jadwaly/` (referenced by `og:url` in `index.html` and the existing README). Because there is no build step, deploying means pushing the static files to the branch Pages publishes from. The repository does not contain a workflow, `CNAME` or Pages configuration, so the publishing source (branch and folder) must be confirmed in the repository's Pages settings.

## Development guidelines

- **Adding or changing products**: use `admin.html` for live data. Edit `js/catalog.js` only for the offline fallback.
- **Adding a product type**: update the `type` options in `admin.html`, the section markup and `fill(...)` calls in `index.html` / `app.js`, and the `typeLabel` / `typeAnchor` maps in `product.js`.
- **Cache busting**: some assets are versioned manually through query strings (`cursor.js?v=7`, `cursor.css?v=7`, `loader.js?v=4`, `loader.css?v=4`, `motion.js?v=1`, `motion.css?v=1`). Increment the value in every HTML file that references the asset when you change it.
- **Contact number**: the WhatsApp number is hard-coded in `index.html` (10 lines), `product.html` (2 lines), `app.js` (an unused constant), and as a fallback in `ctxmenu.js`, in addition to `js/config.js`. Changing it requires updating all of them.
- **Rendering database values**: pass them through `Jadwaly.esc()` before interpolating into HTML strings, as the existing code does.
- **Testing**: the repository has no automated tests or CI. Verify changes manually on `index.html`, `product.html`, `login.html`, `account.html` and `admin.html`, in both configured and unconfigured states, at mobile and desktop widths.

## Limitations

- The fallback catalog references `imgs/pdf1.avif`, `pdf2.avif`, `pdf4.avif`, `pdf5.avif`, `course1.avif`, `course2.avif` and `course5.avif`, none of which exist in `imgs/`. Fallback cards will show broken images.
- Backend schema, policies and storage configuration are not versioned, so the project cannot be recreated from this repository alone.
- Payment verification is fully manual; there is no payment gateway, receipt upload or notification system.
- All UI text is Arabic (Egyptian dialect, `lang="ar" dir="rtl"`). There is no localization layer.
- Dependencies are loaded from CDNs (`jsdelivr`, `cdnjs`) with no integrity hashes or version pinning for `@supabase/supabase-js@2`.
- Several pages have inline `<script>` blocks (`account.html`, `admin.html`, `login.html`) rather than separate files.

## License and attribution

No `LICENSE` file is present in the repository. The previous README stated "© 2026 Jadwaly — all rights reserved"; treat the code and assets as proprietary unless the owner states otherwise.

Third-party material: Font Awesome Free 6.5.1 (icons under CC BY 4.0, per the comment in `index.html`), Readex Pro (font files in `fonts/`; confirm its license terms before redistribution), and Supabase JS client (loaded from CDN).

Built by [@mo7amedxv](https://github.com/mo7amedxv).

<div align="center">

<br/>

<sub>Jadwaly · جدولي</sub>

</div>
