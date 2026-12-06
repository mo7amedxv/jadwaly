<div align="center">

<br/>

<img src="imgs/logo.avif" alt="Jadwaly logo" height="72"/>

<br/><br/>

# Jadwaly — جدولي

**A small storefront for nursery-management PDFs and training courses, with manual order approval.**
Arabic (RTL) interface · static front end · Supabase back end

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

Jadwaly sells digital files and courses to nursery owners and teachers in Egypt. A customer browses the catalog, signs up with a phone number, places an order, and pays by Vodafone Cash. An admin checks the transfer by hand and marks the order confirmed, and only then does the download link appear on the customer's account page.

There is no application server here. The repository is plain HTML, CSS and JavaScript, served as-is, and everything dynamic (catalog, login, orders, the admin panel) is the browser talking directly to Supabase. That keeps hosting free and deployment trivial, but it also means the real access rules live in Supabase, not in this code. More on that under [Security model](#security-model).

If you're picking this project up to maintain it, the sections you most need are [Configuration](#configuration), [Backend schema](#backend-schema-not-in-this-repository) and [Development guidelines](#development-guidelines).

## What it does

**Storefront.** `index.html` is the landing page and catalog. Products are split into four types — `pdf`, `course`, `school` and `extra` — each with its own section and grid. `product.html` is a single detail page that reads `?id=` (or `?n=` for fallback products that have no database id) and shows price, an optional previous price with the computed saving, and up to three related products.

**Accounts.** Customers log in with an Egyptian mobile number and a password. `account.html` lists their orders with a three-step status, shows the Vodafone Cash number for pending paid orders (with a copy button and a prefilled WhatsApp message), and, once an order is confirmed, opens the delivery link.

**Admin.** `admin.html` has three tabs. Orders can be filtered, confirmed, rejected, sent back to pending, or deleted once rejected, and the page keeps a running count of pending orders and confirmed revenue. Products can be created and edited in a slide-over form, including image upload to the `product-images` bucket and the private delivery URL. Customers is a read-only list.

**Presentation.** There's a fair amount of front-end polish layered on top: a one-time-per-session intro animation, a custom cursor and scrollbars on desktop with a fine pointer, a custom right-click menu, scroll-reveal for cards, and a floating WhatsApp button on small screens. All of it checks `prefers-reduced-motion`, and the cursor and context menu step aside on touch devices and in form fields. Accessibility work is visible in the markup (skip links, ARIA labels and live regions, focus trapping in the mobile menu and admin drawer), but no audit has been done, so don't read it as a compliance claim.

## Tech stack

| Layer | Details |
| :-- | :-- |
| Front end | HTML5, CSS3, vanilla JavaScript. No framework, bundler or `package.json`. |
| Back end | [Supabase](https://supabase.com): Auth, Postgres, Storage, via `@supabase/supabase-js@2` from jsDelivr. |
| Icons | Font Awesome Free 6.5.1. `product.html` loads the stylesheet from cdnjs; `index.html` uses inline SVG symbols. |
| Font | Readex Pro (Arabic, weights 400/500/600), self-hosted as WOFF2 in `fonts/`. |
| Images | AVIF, plus one PNG for the social preview. |
| Hosting | GitHub Pages. See [Deployment](#deployment). |

## Project structure

```text
.
├── index.html          Landing page and catalog
├── product.html        Product detail page shell
├── login.html          Sign-in / sign-up
├── account.html        Customer orders and checkout confirmation
├── admin.html          Admin panel (orders, products, customers)
│
├── app.js              Landing page: catalog rendering, sliders, marquee, counters, WhatsApp button
├── product.js          Builds the product detail page
├── loader.js           Intro animation
├── motion.js           Scroll-reveal for cards
├── cursor.js           Custom cursor and scrollbars (fine pointers only)
├── ctxmenu.js          Custom right-click menu
│
├── js/
│   ├── config.js       window.JADWALY_CONFIG: Supabase keys, phone numbers
│   ├── catalog.js      window.JADWALY_CATALOG: offline fallback products
│   ├── common.js       window.Jadwaly: Supabase client, auth, product loading, card markup
│   └── nav.js          Mobile navigation
│
├── style.css           Landing, login and product-page styles
├── panel.css           Shared styles for account.html and admin.html
├── product.css         product.html styles
├── loader.css          Intro animation
├── motion.css          Scroll-reveal and page transitions
├── cursor.css          Cursor and scrollbar styles
│
├── fonts/              Readex Pro WOFF2 files
└── imgs/               Logo, favicon, hero and login images, og-image.png
```

`account.html`, `admin.html` and `login.html` keep their page logic in inline `<script>` blocks rather than separate files. Everything shared between pages goes through `js/common.js`.

## Getting started

You need a static file server and nothing else. There's no install step.

```bash
git clone https://github.com/mo7amedxv/jadwaly.git
cd jadwaly
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Python is just the shortest option; any static server will do. Serve the files rather than double-clicking them: the pages load scripts from CDNs and rely on relative links between pages, and a local server behaves much closer to GitHub Pages than `file://` does.

With the default `js/config.js` the site talks to whatever Supabase project is configured there. To work against your own, point `SUPABASE_URL` and `SUPABASE_ANON_KEY` at it and create the tables described below. If Supabase isn't configured at all, the storefront still renders from the fallback catalog; login, account and admin won't work.

## Configuration

Everything lives in `js/config.js`, which sets `window.JADWALY_CONFIG`.

| Key | What it's for |
| :-- | :-- |
| `SUPABASE_URL` | Your Supabase project URL. |
| `SUPABASE_ANON_KEY` | The publishable (anon) key. Never put a `service_role` key in this file. |
| `EMAIL_DOMAIN` | Domain used to turn a phone number into an auth email (`<phone>@<EMAIL_DOMAIN>`). The code falls back to `jadwaly.app`. Nothing is ever sent to that address. |
| `WHATSAPP` | Number behind every `wa.me` link built by `Jadwaly.wa()`. |
| `PAY_NUMBER` | Vodafone Cash number shown on pending paid orders. |

The whole file is served to every visitor, so treat all of it as public. When Supabase isn't configured (`Jadwaly.configured` is false), the site falls back to `js/catalog.js`, product buy buttons open WhatsApp instead of the account flow, and the account and admin pages show a "not configured" message.

## How it works

### Shared module

`js/common.js` is the center of the front end. It needs the Supabase CDN script, `js/config.js` and `js/catalog.js` loaded before it, and it publishes `window.Jadwaly` with the client (`sb`), formatting and escaping helpers, phone handling, auth wrappers, `loadProducts()` and `cardHTML()`. Every page that touches data includes the same four script tags in the same order:

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="js/config.js"></script>
<script src="js/catalog.js"></script>
<script src="js/common.js"></script>
```

### Phone-number login

Supabase Auth wants an email, but customers log in with a phone number. The number is normalized (Arabic-Indic digits converted, everything else stripped), checked against `^01[0125]\d{8}$`, and turned into `<phone>@<EMAIL_DOMAIN>` for email-and-password auth. The name and phone are also sent as sign-up metadata. `login.html` honors a `next` query parameter, but only for values that start with `account.html`.

One setup detail the code depends on: `login.html` tells you to turn off "Confirm email" in Supabase, because the fake addresses can never confirm. If sign-up returns no session, that's the first thing to check.

### Catalog loading

`loadProducts()` asks Supabase for `products` where `active = true`, ordered by `sort_order`. If that errors or comes back empty, it quietly returns `window.JADWALY_CATALOG` instead, so the page is never blank. Columns are mapped to the shape the UI uses (`description` → `desc`, `was_price` → `was`, `image_url` → `img`). `details` and `features` are optional columns; if they exist, they fill the "about" and "what you get" sections on the product page.

### Order flow

```text
catalog card ─► account.html?buy=<product id> ─► customer confirms
                                                      │ insert into orders (user_id, product_id)
                                                      ▼
                                         pending · payment number shown
                                                      │ customer pays by Vodafone Cash,
                                                      │ sends the receipt on WhatsApp
                                                      ▼
                        admin.html: confirm / reject ─► confirmed | rejected
                                                      │
                                                      ▼
                    account.html: "open / download" reads product_secrets.delivery_url
```

Nothing here is automated. There is no payment gateway; a person looks at the transfer and flips the status.

### Backend schema (not in this repository)

The repo has no SQL, migrations or policy files, so this is reconstructed from the queries the client makes. The Supabase project needs:

| Object | Columns the client uses |
| :-- | :-- |
| `profiles` | `id`, `full_name`, `phone`, `is_admin`, `created_at` |
| `products` | `id`, `type`, `name`, `description`, `price`, `was_price`, `badge`, `featured`, `active`, `sort_order`, `image_url`; optionally `details`, `features` |
| `product_secrets` | `product_id`, `delivery_url` |
| `orders` | `id`, `user_id`, `product_id`, `status` (`pending` / `confirmed` / `rejected`), `price`, `created_at` |
| Storage bucket `product-images` | Publicly readable; the admin form uploads here |

A few things can't be verified from the front-end code and need checking against the live project: how a `profiles` row gets created at sign-up, how `orders.price` is filled in (the client never sends it), which constraint makes a duplicate order return error code `23505` (the account page treats that as success), and what the Row Level Security policies actually say.

### Security model

The anon key is meant to be public, so everything depends on Row Level Security. The `is_admin` check in `admin.html` only redirects the browser; anyone can call Supabase directly, so RLS must restrict order updates, product writes and customer reads to admins. Likewise `product_secrets.delivery_url` should be readable only by admins and by the customer who owns a confirmed order for that product. Since none of those policies are versioned here, exporting them into the repo would be a worthwhile first improvement.

On the client side, database values are escaped with `Jadwaly.esc()` before going into HTML strings, and delivery URLs must start with `http://` or `https://` both when saved in the admin form and again before the account page opens them.

## Deployment

The live site is at `https://mo7amedxv.github.io/jadwaly/` (the same URL appears in `og:url` in `index.html`). With no build step, a deploy is just pushing the files to whatever branch GitHub Pages publishes from. The repository has no workflow, `CNAME` or Pages config, so check the Pages settings on GitHub to confirm which branch and folder that is.

## Development guidelines

- **Products:** manage the live catalog from `admin.html`. Only touch `js/catalog.js` for the offline fallback.
- **New product type:** add it to the `<select>` in `admin.html`, add a section and a `fill(...)` call in `index.html` and `app.js`, and extend the `typeLabel` and `typeAnchor` maps in `product.js`.
- **Cache busting:** a few assets are versioned by hand with query strings — `cursor.js` and `cursor.css` (`?v=7`), `loader.js` and `loader.css` (`?v=4`), `motion.js` and `motion.css` (`?v=1`). If you change one, bump the number in every HTML file that references it.
- **Changing the WhatsApp number:** `js/config.js` is the intended source, but the number is also hard-coded on 10 lines of `index.html`, 2 lines of `product.html`, in an unused constant at the top of `app.js`, and as a fallback in `ctxmenu.js`. Search for it and update all of them.
- **Rendering data:** anything that comes from the database goes through `Jadwaly.esc()` before it's interpolated into a template string. Keep it that way.
- **Testing:** there are no automated tests and no CI. Click through `index.html`, `product.html`, `login.html`, `account.html` and `admin.html`, with and without Supabase configured, on a phone-sized viewport and a desktop one.

## Known limitations

- The fallback catalog points at `imgs/pdf1.avif`, `pdf2.avif`, `pdf4.avif`, `pdf5.avif`, `course1.avif`, `course2.avif` and `course5.avif`. None of those exist in `imgs/`, so fallback cards show broken images.
- The backend can't be rebuilt from this repo alone. Schema, RLS policies and the storage bucket live only in Supabase.
- Payments and confirmations are fully manual, with no receipt upload and no notifications.
- The interface is Arabic only (Egyptian dialect), with no translation layer.
- Scripts and styles come from CDNs (jsDelivr, cdnjs), and the Supabase client is loaded as `@supabase/supabase-js@2` with no exact version or integrity hash.

## License and attribution

There's no `LICENSE` file. The earlier README carried "© 2026 Jadwaly — all rights reserved", so assume the code and assets are proprietary unless the owner says otherwise.

Third-party pieces: Font Awesome Free 6.5.1 (icons under CC BY 4.0; keep the attribution comment in `index.html`), the Readex Pro font files in `fonts/` (check their license before redistributing), and the Supabase JS client, loaded from CDN.

Maintained by [@mo7amedxv](https://github.com/mo7amedxv).

<div align="center">

<br/>

<sub>Jadwaly · جدولي</sub>

</div>
