# VELORA — Changelog

All changes inside `VELORA-FINAL` are recorded by phase per Safety Rule S8.

## Phase 0 — Workspace Check, Backup & Working Copy
- Created `VELORA-BACKUP-20261203-0021/` and `VELORA-BACKUP-20261203-0021.zip` (8 files, 8,808,124 bytes verified) from the confirmed source folder.
- Created working copy `VELORA-FINAL/` (8 files, 8,808,124 bytes) next to the original source folder.

## Phase 1 — Audit
- Created `CHANGELOG.md` — Initialized phase-by-phase change log per Safety Rule S8.
- Audited existing 8 files, 10 views, 11 products, design tokens, and missing Section 3 / 5 / 8 deliverables; documented the gap list before building.

## Phase 2 — Shared Data & Media Assets
- Backed up `data/products.json` to `.previous/data/products.json` per Safety Rule S4.
- Extracted the 11 V3 product images into `standalone/public/assets/images/v3/` and added 8 original VELORA editorial studio photographs in `standalone/public/assets/images/editorial/`.
- Updated `data/products.json` to the full 50-product catalogue (Women 12, Men 10, Perfume 6, Watches 6, Shoes 6, Bags 5, Jewelry 5) with per-variant SKUs/stock, fit confidence notes, image sources, and exact discount math.
- Created `data/products.csv` generated directly from `data/products.json` (header + 50 product rows).

## Phase 3 — Part A Backend (Node.js + Express + SQLite)
- Backed up `package.json` to `.previous/package.json` per Safety Rule S4 and updated root `package.json` to run `standalone/server.js`.
- Created `standalone/package.json` and `standalone/.env.example` documenting `PORT`, `NODE_ENV`, `DB_PATH`, `SESSION_SECRET`, and `ADMIN_API_KEY`.
- Created `standalone/db/schema.sql`, `standalone/db/database.js`, and `standalone/db/seed.js` with all 14 required tables and seeding from `data/products.json`.
- Created `standalone/middleware/auth.js`, 5 model modules (`standalone/models/*.js`), 9 route modules (`standalone/routes/*.js`), and `standalone/server.js`.
- Ran `npm install`, `npm run seed`, and verified all REST endpoints via `test_api.mjs`.

## Phase 4 — Part A Frontend (HTML5 + CSS3 + ES6+ Modules)
- Created `standalone/public/index.html` semantic shell with 11 views, marquee, slim sticky header, mega menus, mobile drawer, mega footer, and modals/drawers (zero inline `<style>` or executable `<script>` blocks).
- Created `standalone/public/css/tokens.css`, `layout.css`, `components.css`, and `views.css` using the locked Ivory palette (`#FAF7F2`, `#131109`, `#A9853F`, `#C9A86A`, `#E8CFC4`, `#E9DCC0`) and locked typography (`Marcellus`, `Cormorant Garamond`, `Jost`).
- Created modular ES6+ files (`standalone/public/js/config.js`, `currency.js`, `api.js`, `state.js`, `components.js`, `app.js`, and `views/{home,shop,product,cartCheckout,secondary}.js`) implementing all 11 views and 60 features wired to the backend API with `/data/products.json` fallback.

## Phase 5 — Part B WordPress + WooCommerce Theme
- Created installable WordPress theme under `wordpress/velora/` (`style.css`, `functions.php`, `header.php`, `footer.php`, `front-page.php`, `archive-product.php`, `single-product.php`, `index.php`, `page.php`, `404.php`).
- Created modular PHP integrations in `wordpress/velora/inc/` (`customizer.php`, `woocommerce.php`, `schema.php`, `helpers.php`) exposing the locked palette/fonts in Customizer, native WooCommerce fees (15% 3-piece bundle + $8 gift wrap), free-shipping bar, fit confidence, low-stock checks, and Product/FAQ JSON-LD.
- Created `wordpress/velora/template-parts/*`, `wordpress/velora/page-templates/*` (Lookbook, Atelier, Help/Tracking, Wishlist, Compare), `wordpress/velora/woocommerce/*` native wrappers, `assets/css/velora-wp.css`, `assets/js/velora-wp.js`, `assets/images/*`, and `languages/velora.pot`.
- Generated `wordpress/velora-woocommerce-products.csv` from `data/products.json` containing all 50 variable products, attributes, stock, prices, and fit metadata.

## Phase 6 — Part C Shopify Online Store 2.0 Theme
- Created `shopify/velora/config/settings_schema.json` and `settings_data.json` with the locked Ivory palette (`#FAF7F2`, `#131109`, `#A9853F`, `#C9A86A`, `#E8CFC4`, `#E9DCC0`) and locked fonts (`Marcellus`, `Cormorant Garamond`, `Jost`).
- Created `shopify/velora/layout/theme.liquid`, `locales/en.default.json`, `snippets/*`, `sections/*` (marquee, header, mega-footer, hero with native `/cart/add.js` glass card, circular categories, featured collection, bestsellers, private sale, spotlights, shop the look, reviews wall, newsletter, and all view sections), and `templates/*.json` + `templates/customers/*.json`.
- Created `shopify/velora/assets/velora-shopify.css`, `velora-shopify.js`, and copied bundled product/editorial images.
- Generated `shopify/velora-shopify-products.csv` from `data/products.json` across all 50 unique product handles and variant SKUs.

## Phase 7 — Final Documentation & Section 10 Verification
- Backed up `README.md` and `PAGES.md` to `.previous/` per Safety Rule S4.
- Rewrote `README.md` with run instructions, environment variables, WordPress & Shopify install/CSV import instructions, Section 8D 11-view mapping table, metafield list, library licences, and rollback instructions.
- Rewrote `PAGES.md` documenting every view and verified feature across Standalone, WordPress, and Shopify.
- Executed full Section 10 test pass (grep scan across 117 files, 50-product JSON/CSV parity across all 3 builds, and live Chromium Playwright E2E + responsive checks at 360/768/1024/1440px).

## Final Audit, Header/Footer Redesign & Vercel Prep
- Saved pre-edit copies of modified files (`standalone/public/index.html`, `css/{tokens,layout}.css`, `js/{app,api,views/cartCheckout}.js`, `wordpress/velora/{header,footer}.php`, `wordpress/velora/assets/css/velora-wp.css`, `shopify/velora/sections/{header,mega-footer}.liquid`, `shopify/velora/assets/velora-shopify.css`) to `.previous/` per Safety Rule S4.
- Redesigned header across all 3 builds into a balanced 3-zone 64px/56px couture layout with centered diamond crest + uniform `VELORA` wordmark.
- Redesigned Ink mega footer across all 3 builds with architectural crest, hairline rules, promise/assurances band, vertical-divided navigation columns, and framed 7-house directory cards.
- Fixed instant top-of-page scroll reset (`scrollTop = 0` + overlay cleanup on `navigate()`) so every view opens cleanly at the top with no lingering backdrop.
- Fixed `cartCheckout.js` inline promo confirmation persistence after cart re-render and updated `routes/cart.js` + `state.js` so invalid promo codes return clean validation state without browser 400 console noise.
- Added `scripts/final-audit.js` generating `AUDIT-REPORT.md` (`10/10` PASS).
- Prepared `vercel-deploy/` static bundle with `vercel.json`, `.vercelignore`, `./` relative paths, and `velora-api-mode="static"` zero-404 fallback.
- Refined header responsive breakpoint (`1120px`) and currency selector nowrap so `970px`–`1120px` viewports have zero wordmark overlap.
- Added root `.gitignore` and root `vercel.json` (`outputDirectory: "vercel-deploy"`) for one-click GitHub → Vercel deployment.

- Replaced inline `node -e` shell command in `vercel.json` with cross-platform `scripts/build-vercel.js` (`outputDirectory: "dist"`), supporting both `vercel-deploy/` and `standalone/public/ + data/products.json` fallback with `velora-api-mode="static"`, and added `dist/` to `.gitignore`.
- **Footer, Mobile Hero, Responsive & Speed Optimization Pass:**
  - Redesigned Ink mega footer (`standalone/public/index.html`, `css/layout.css`, `js/app.js`, plus synced mobile responsiveness in `wordpress/velora/assets/css/velora-wp.css` and `shopify/velora/assets/velora-shopify.css`) with crest & Return-to-Top pill, Private Client Invitations card + 2x2 SVG assurance grid, quick Fit Finder/Size Guide/Gift Card pills, interactive mobile tap-to-expand accordions, and 7-house mobile pill cards.
  - Optimized 12 editorial/product JPEGs (~6.1 MB -> ~829 KB, ~86% reduction) synced across Standalone, `vercel-deploy/`, WordPress, and Shopify; added `<link rel="preload">` / `<link rel="modulepreload">` in HTML, parallelized `hydrateInitialState()` in `state.js`, non-blocking reviews load in `home.js`, and Express static caching headers in `standalone/server.js`.
  - Updated mobile Hero layout (`views.css`) so hero photography + headline + subline + full-width "Shop New Arrivals" CTA + compact horizontal glass card all appear cleanly above the fold on 360px mobile screens with zero image overlap.
  - Hardened `forceScrollTop()` + `history.scrollRestoration = "manual"` + `hashchange` handling in `js/app.js`, and converted `#bundlePickerGrid` to responsive `.bundle-picker-grid` (2 cols on mobile).
- **Final Card & Couture Monument Footer Pass:**
  - Stacked `.card-meta-row` vertically across all screen sizes (`components.css`, `velora-shopify.css`, `velora-wp.css`) so long currency strings (including PKR `Rs 361,200`) and star counts never collide or cross card borders at any viewport (`360px`–`1440px`).
  - Built brand-new 3-band couture Ink footer (`standalone/public/index.html`, `css/layout.css`, `wordpress/velora/footer.php`, `shopify/velora/sections/mega-footer.liquid`): open editorial top showcase with underline newsletter + 3-column deck, compact Seven Houses strip, and grand closing `VELORA` wordmark monument above copyright/Back-to-Top/payments.
  - Added `?v=4.2` asset cache-busting and `no-cache` headers for CSS/JS/HTML in `standalone/server.js`.
- **Minimal 4-Column Couture Ink Footer Pass:**
  - Replaced multi-band footer with an ultra-clean 4-column Ink footer (`standalone/public/index.html`, `css/layout.css`, `vercel-deploy/`, `wordpress/velora/footer.php`, `velora-wp.css`, `shopify/velora/sections/mega-footer.liquid`, `velora-shopify.css`) featuring the geometric VELORA emblem + brand copy on the left, balanced *Shop / Client Care / Maison* columns (with clean dot markers on Client Care & Maison), thin hairline divider, and centered copyright row, plus clean 2-col responsive stacking on mobile (`360px`).
  - Wired global `[data-open-sizeguide]` and `[data-open-fit]` modal click handlers in `standalone/public/js/components.js`, hid the empty `.compare-tray` off-screen (`visibility: hidden` + `translateY(calc(100% + 2.5rem))`) so zero outline peeks below the footer, and bumped CSS cache-buster query string to `?v=5.0`.
