# VELORA — Luxury Fashion E-Commerce Storefront (Final Multi-Platform Release)

VELORA is a luxury fashion, fragrance, leather goods, fine jewelry, footwear, and horology storefront built in **three complete, 100% original native codebases** sharing **one locked Ivory design system** and **one 50-product canonical catalogue**:

- **Part A (`standalone/`):** HTML5 + CSS3 + vanilla ES6+ modules + Node.js + Express + SQLite
- **Part B (`wordpress/velora/`):** Original WordPress + WooCommerce PHP theme + WooCommerce CSV
- **Part C (`shopify/velora/`):** Original Shopify Online Store 2.0 Liquid theme + Shopify CSV
- **Shared Source of Truth (`data/`):** `data/products.json` and `data/products.csv` (50 products: Women 12, Men 10, Perfume 6, Watches 6, Shoes 6, Bags 5, Jewelry 5)

---

## 1. Locked Design Tokens

- **Palette (Ivory — Final):**
  - Ivory background: `#FAF7F2`
  - Ink text / dark bands / mega footer: `#131109`
  - Gold primary accent: `#A9853F`
  - Gold Bright hover / highlights: `#C9A86A`
  - Blush soft accent / sale badges: `#E8CFC4`
  - Champagne hairlines / neutral borders: `#E9DCC0`
  - Cards: `#FFFFFF` (muted text: Ink at 60% opacity)
- **Typography:**
  - Display / headings: `Marcellus`
  - Editorial serif accents / quotes: `Cormorant Garamond`
  - Body / UI / buttons / navigation: `Jost`

---

## 2. Running Part A — Standalone Web App (Node.js + Express + SQLite)

### Install & Start
From `VELORA-FINAL/` (or inside `VELORA-FINAL/standalone/`):

```bash
cd VELORA-FINAL/standalone
npm install
npm run seed
npm start
```

Or from `VELORA-FINAL/`:

```bash
npm install
npm start
```

Open `http://localhost:3000` in your browser. The server automatically initializes `standalone/db/schema.sql` and seeds all 50 products from `data/products.json` on first start if the database is empty.

### Environment Variables (`standalone/.env.example`)
Copy `standalone/.env.example` to `standalone/.env` before deploying:

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | HTTP server listen port |
| `NODE_ENV` | `development` | Runtime mode (`development` or `production`) |
| `DB_PATH` | `./db/velora.sqlite` | SQLite database file path |
| `SESSION_SECRET` | Ephemeral CSPRNG at runtime | HMAC secret for signing client auth tokens |
| `ADMIN_API_KEY` | *(blank — disabled)* | Required `x-admin-key` / `Bearer` token to unlock `/api/admin/*` |

> **Security note:** No passwords, API keys, or payment credentials are hard-coded. Admin routes (`/api/admin/products`, `/api/admin/orders`, `/api/admin/subscribers`) return `503` until `ADMIN_API_KEY` is explicitly configured in the environment. Standalone checkout is clearly labelled **DEMO** and never processes real card charges.

### REST API Endpoints
- `GET /api/health` — Service status
- `GET /api/categories` — All 7 categories with product counts
- `GET /api/products` — Filter (`category`, `subcategory`, `color`, `size`, `minPrice`, `maxPrice`, `search`, `sale`), sort (`featured`, `price-asc`, `price-desc`, `newest`, `rating`), paginate (`page`, `limit=16`)
- `GET /api/products/:id` — Product detail, variant stock, reviews, and related items
- `POST /api/products/:id/reviews` — Submit a verified review
- `GET /api/cart`, `POST /api/cart/items`, `PATCH /api/cart/items/:itemId`, `DELETE /api/cart/items/:itemId`
- `POST /api/cart/promo`, `POST /api/promo/validate` (`VELORA10` = 10% off)
- `POST /api/cart/gift-wrap` (`+$8` signature gift box)
- `POST /api/orders` — Saves order in SQLite (`VLR-YYYYMMDD-XXXX`), awards loyalty points, decrements stock, clears cart
- `GET /api/orders/track/:orderNumber` — Order tracking timeline
- `GET /api/wishlist`, `POST /api/wishlist/toggle`
- `POST /api/newsletter`, `POST /api/notify` (back-in-stock alerts)
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/addresses`
- `GET /api/admin/products`, `GET /api/admin/orders`, `GET /api/admin/subscribers` (protected by `ADMIN_API_KEY`)

---

## 3. Installing Part B — WordPress + WooCommerce Theme

1. Compress `VELORA-FINAL/wordpress/velora/` into `velora.zip`.
2. In WordPress Admin go to **Appearance → Themes → Add New → Upload Theme**, upload `velora.zip`, and click **Activate**.
3. Ensure **WooCommerce** is installed and activated.
4. Import the 50 shared products via **Products → Import**, selecting `VELORA-FINAL/wordpress/velora-woocommerce-products.csv`.
   - Product images are bundled inside `wordpress/velora/assets/images/` (`v3/` and `editorial/`) or can be uploaded to the WordPress Media Library prior to import.
5. Create WordPress pages for Lookbook, Atelier, Help, Wishlist, and Compare and assign the matching page templates under **Page Attributes → Template** (`VELORA Lookbook AW26`, `VELORA Atelier`, `VELORA Help, FAQ & Order Tracking`, `VELORA Wishlist`, `VELORA Compare`).
6. Create a WooCommerce coupon `VELORA10` (10% percentage discount) under **Marketing → Coupons**.
7. Customize the locked palette/fonts and hero featured product ID under **Appearance → Customize → VELORA Design Tokens (Ivory)**.

---

## 4. Uploading Part C — Shopify Online Store 2.0 Theme

1. Compress the contents of `VELORA-FINAL/shopify/velora/` into `velora-shopify.zip`.
2. In Shopify Admin go to **Online Store → Themes → Add theme → Upload zip file** and upload `velora-shopify.zip`.
3. Import the 50 shared products (all 514 colour × size variants) via **Products → Import**, selecting `VELORA-FINAL/shopify/velora-shopify-products.csv`.
4. Create Shopify pages (`lookbook`, `atelier`, `help`, `wishlist`, `compare`) and assign templates `page.lookbook`, `page.atelier`, `page.help`, `page.wishlist`, and `page.compare`.
5. Create a Shopify discount code `VELORA10` (10% off) and an automatic 15% discount for 3+ items in **Discounts**.

### Shopify Product Metafields Defined
| Namespace & Key | Type | Purpose |
|---|---|---|
| `velora.fit_note` | `single_line_text_field` | Model height/size worn and technical sizing note |
| `velora.fit_confidence` | `single_line_text_field` | Tailoring fit verdict displayed on the product page |
| `velora.image_source` | `single_line_text_field` | Recorded provenance of the product photograph |
| `reviews.rating` | Standard Shopify rating | Star rating rendered by `snippets/rating-stars.liquid` |

---

## 5. Cross-Platform 11-View Mapping Table (Section 8D)

| # | View | Standalone Route / File | WordPress Template | Shopify Template / Section |
|---|---|---|---|---|
| 1 | **Home** | `#/home` (`standalone/public/js/views/home.js`) | `front-page.php` | `templates/index.json` (`hero`, `circular-categories`, `featured-collection`, `bestsellers`, `private-sale`, `perfume-spotlight`, `watches-spotlight`, `shop-the-look`, `reviews-wall`, `newsletter`) |
| 2 | **Shop** | `#/shop` (`standalone/public/js/views/shop.js`) | `archive-product.php` | `templates/collection.json` (`sections/main-collection.liquid`) |
| 3 | **Product** | `#/product/:id` (`standalone/public/js/views/product.js`) | `single-product.php` | `templates/product.json` (`sections/main-product.liquid`) |
| 4 | **Cart** | `#/cart` (`standalone/public/js/views/cartCheckout.js`) | `woocommerce/cart/cart.php` | `templates/cart.json` (`sections/main-cart.liquid`) |
| 5 | **Checkout** | `#/checkout` (`standalone/public/js/views/cartCheckout.js`) | `woocommerce/checkout/form-checkout.php` (native WooCommerce) | Shopify native Checkout (`/checkout`) |
| 6 | **Wishlist** | `#/wishlist` (`standalone/public/js/views/secondary.js`) | `page-templates/template-wishlist.php` | `templates/page.wishlist.json` (`sections/main-wishlist.liquid`) |
| 7 | **Compare** | `#/compare` (`standalone/public/js/views/secondary.js`) | `page-templates/template-compare.php` | `templates/page.compare.json` (`sections/main-compare.liquid`) |
| 8 | **Lookbook AW26** | `#/lookbook` (`standalone/public/js/views/secondary.js`) | `page-templates/template-lookbook.php` | `templates/page.lookbook.json` (`sections/main-lookbook.liquid`) |
| 9 | **Atelier (About)** | `#/atelier` (`standalone/public/js/views/secondary.js`) | `page-templates/template-atelier.php` | `templates/page.atelier.json` (`sections/main-atelier.liquid`) |
| 10 | **Help / FAQ / Order Tracking** | `#/help` (`standalone/public/js/views/secondary.js`) | `page-templates/template-help.php` (`[woocommerce_order_tracking]`) | `templates/page.help.json` (`sections/main-help.liquid`) |
| 11 | **Account** | `#/account` (`standalone/public/js/views/secondary.js`) | `woocommerce/myaccount/my-account.php` (native WooCommerce) | `templates/customers/{account,login,register}.json` (`main-account`, `main-login`, `main-register`) |

---

## 6. Libraries & Licences

| Library / Font | Version | Source | Licence |
|---|---|---|---|
| `express` | `^4.19.2` | npm (`expressjs/express`) | MIT License |
| `sqlite3` | `^5.1.7` | npm (`TryGhost/node-sqlite3`) | BSD-3-Clause License |
| `Marcellus` | Google Fonts | Google Fonts | SIL Open Font License 1.1 |
| `Cormorant Garamond` | Google Fonts | Google Fonts | SIL Open Font License 1.1 |
| `Jost` | Google Fonts | Google Fonts | SIL Open Font License 1.1 |

Zero third-party CSS frameworks, zero copied theme templates, and zero unverified dependencies are used.

---

## 7. Rollback & Backup Instructions (Safety Rules)

- **Original untouched source:** Preserved read-only at `Velora_Final_Workspace/Velora_Final_Workspace/`.
- **Verified Phase 0 Backup:**
  - Folder: `VELORA-BACKUP-20261203-0021/`
  - Archive: `VELORA-BACKUP-20261203-0021.zip`
- **Single-file rollback inside `VELORA-FINAL/`:** Every overwritten file (`data/products.json`, `package.json`, `README.md`, `PAGES.md`) has its original pre-edit copy preserved under `VELORA-FINAL/.previous/` with its matching relative path. Copy any file from `.previous/` back to restore that single file.
- **Full workspace rollback:** Extract `VELORA-BACKUP-20261203-0021.zip` or copy `VELORA-BACKUP-20261203-0021/` to restore the exact pre-build state.
