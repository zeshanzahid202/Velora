# VELORA V4 — Redesign Plan (decided 2 Dec 2026)

Status: PLAN — not built yet. Decisions below were made by the agent on the
user's instruction ("design jaisa tumhara dil kare waisa karo, bas website
pyari, premium, attractive honi chahiye" — no more colour/typography questions).
Every decision lists its reason, and where it came from (top-brands research
or V3 verification). Nothing here is a sales claim.

## 0. What V4 fixes (user's corrections, voice call 2 Dec ~18:39 PKT)

| # | V3 problem | V4 fix |
|---|---|---|
| 1 | "Not a template. A selling machine." USP section + Generic $59 Theme vs VELORA comparison table pitched the *theme* to buyers. | **REMOVE all selling disclosure.** No comparison table, no "theme" language, no price anchoring against other themes anywhere in the store. The store must look like a real luxury fashion store. USP space becomes real-store trust content: craftsmanship, quality, shipping, returns, warranty. |
| 2 | Only 11 products; Shop page looked empty. | **~50 products total** (Women 12, Men 10, Perfume 6, Watches 6, Shoes 6, Bags 5, Jewelry 5). Shop shows **15–20 per page** (16 per page = 4 rows × 4 cols) with pagination + Load More. No empty space. Every product: name, price, was-price, rating, reviews count, colours, badge, image, alt text. |
| 3 | Header too tall. | **Slim sticky header: 64 px desktop / 56 px mobile** (Zara / Gucci / SSENSE style). Top announcement bar becomes a **scrolling marquee** (32 px). Mobile: hamburger + icons only, no overflow — horizontal overflow is a release blocker. |
| 4 | Not matched to top brands. | Header height, grid density (4 per row desktop), and footer structure follow the top-brands research file (`top-brands-research.md`) — see §6. |

## 1. Colour palette — V4 (refined Ivory–Gold, not replaced)

V3 tokens verified in code: Ivory #FAF7F2, Ink #131109, Gold #A9853F,
Gold-bright #C9A86A, Blush #E8CFC4. V4 keeps this base and tightens it.

| Token | V4 value | Use | Why |
|---|---|---|---|
| Ivory (bg) | `#FAF7F2` | Page background | Warm paper white — luxury editorial feel, softer than pure white. |
| Ivory-2 | `#F2EBDF` | Alt sections, cards | Subtle section rhythm without hard lines. |
| Ink | `#131109` | Text, header, footer | Near-black warm ink (V3 code value — the spec's #111111 was never in the code; V4 locks the real value). |
| Gold (primary) | `#A9853F` | Prices, CTAs, active states | Deeper gold reads expensive; bright gold everywhere looks cheap (Flatsome/WoodMart pattern — gold overuse = marketplace look). |
| Gold-bright | `#C9A86A` | Hover, dividers, small accents | Sparingly — max ~5% of any viewport. |
| Blush | `#E8CFC4` | Badges, lookbook, soft highlights | Feminine warmth without pink overload. |
| Champagne | `#E9DCC0` | Hairlines, secondary neutral | Already in V3 code; formalised in V4. |
| Muted | `#7C7563` | Secondary text | Warm grey-brown, not cold grey. |

Rule: **Ink + Ivory carry 85% of every page; Gold + Blush are accents only.**
Dark mode stays (V3 had it) but light Ivory is the default — luxury stores
(Gucci, Dior, SSENSE) are light-first.

## 2. Typography — V4 (kept from V3, scale refined)

Research finding: premium Shopify themes (Prestige) win with *large imagery,
generous white space, large type, few colours* — not with exotic fonts.
No theme research source named a better pairing than V3's, so V3's stack stays.

| Role | Font | Notes |
|---|---|---|
| Display / headings | **Marcellus** (serif, roman capitals) | Luxury roman feel; hero + section titles. Uppercase, letter-spacing 0.08–0.14em. |
| Editorial / quotes / lookbook | **Cormorant Garamond** | Italic quotes, lookbook captions, Atelier story. |
| Body / UI / prices | **Jost** (geometric sans) | Clean, fashion-forward; buttons, nav, product names, prices. |

Scale (desktop): hero display clamp(3rem, 7vw, 5.5rem); section title
clamp(1.9rem, 3.5vw, 2.6rem); product name 0.95rem uppercase, ls 0.06em;
body 1rem / 1.6; small labels 0.72rem uppercase, ls 0.12em.
Mobile: hero 2.4rem, section 1.6rem, never smaller than 0.85rem body.
Google Fonts with `font-display: swap`; system fallbacks Georgia / Segoe UI.

## 3. Layout — header, grid, footer (top-brand matched)

- **Announcement marquee (32 px, scrolling):** "Complimentary shipping over
  $150 · Extended returns 30 days · New Season AW26" — loops, pauses on hover.
- **Slim sticky header (64/56 px):** left nav (Shop, Lookbook, Atelier, Help),
  centre wordmark VELORA, right search / account / wishlist / bag icons with
  counts. Glassmorphism on scroll only (subtle, not frosted-white block).
  Mobile: logo + 3 icons + hamburger; slide-in menu; no horizontal scroll.
- **Hero:** full-width editorial image, one headline, one CTA, glass product
  card — same as V3, tightened copy (no theme-selling copy).
- **Circular categories:** 7 circles (Women, Men, Perfume, Watches, Shoes,
  Bags, Jewelry) — keep, they tested well; each filters Shop.
- **Product grid:** 4 cols desktop, 3 tablet, 2 mobile; card = image,
  quick-add on hover, wishlist heart, name, price (+was), rating stars,
  colour dots. 16 per page + Load More (adds 16) + numbered pagination.
- **Sections order (Home):** marquee → header → hero → circular categories →
  countdown sale band → New Arrivals (8) → Icons/Bestsellers (8) → Perfume
  spotlight → Watches spotlight → Shop the Look → reviews wall → editorial
  banner → perks (shipping/returns/warranty/secure payment) → newsletter →
  footer.
- **Footer (luxury structure):** giant VELORA wordmark, 4 columns (Shop /
  Company / Client Care / Connect), newsletter, payment marks, copyright,
  "Crafted in small batches" line. No theme-selling column.
- **Trust content (replaces old USP section):** "Crafted to last" —
  craftsmanship, materials, 30-day returns, 2-year warranty, complimentary
  shipping over $150, secure checkout. Real-store language only.

## 4. Pages — V4 (10 views kept, 1 added, 2 tools kept)

Kept from V3 (10 views): Home, Shop, Product, Cart, Checkout, Wishlist,
Compare, Lookbook AW26, Atelier, Help/FAQ (with Order Tracking tool).
**Added:** Account page (view-account: sign in / register / order history —
local demo auth in V4, real auth in WP/Shopify mapping). **Total: 11 views.**
Overlays kept: cart drawer, Quick View, full-screen search, compare tray.
Checkout stays demo payments in the static build; real gateways only in the
WP/Shopify builds (never fake a successful payment).

## 5. Features — V4 (kept + new)

Kept from V3 (all verified working): search, filters, sort, Quick View,
wishlist, cart drawer + page, VELORA10 promo, bundle builder (3 = 15% off),
Fit Finder, Compare, currency switcher (USD/PKR/EUR/GBP), gift wrap,
loyalty points, countdown, Shop the Look, order confirmation.
**New in V4:** 50-product catalog; pagination + Load More; persistent cart
(localStorage first, then backend); account + order history; recently-viewed
rail (real, from browsing); back-in-stock notify (email capture, stored);
size-guide as standalone page section; breadcrumb + structured data (JSON-LD
Product/Offer) for SEO; image lazy-loading + WebP notes for the WP build.

## 6. Top-brands patterns used (from top-brands-research.md)

Full per-brand notes are in `top-brands-research.md` (§A–H). Patterns applied here:
1. Light-first, restrained palette, large imagery, generous white space
   (Prestige / Gucci / Dior pattern).
2. Slim sticky header + scrolling announcement (Zara / SSENSE pattern).
3. 4-per-row grid, 15–20 products per page (mass fashion pattern).
4. Shop-the-look + lookbook hotspots (Impulse / Prestige / Blum pattern).
5. Size chart next to size picker, swatches, quick view, sticky add-to-cart
   (table stakes across WoodMart, Flatsome, Impulse, Prestige).
6. Free-shipping progress bar + stock counter + countdown (conversion
   built in, not via apps).
7. Multiple demos/presets expected of a theme — V4 keeps 4 category demos
   (Women/Men/Shoes & Bags/Jewelry & Bags) as storefronts, not as a sales list.
8. Speed stated only with a verifiable number — V4 claims no PageSpeed
   score until measured.

## 6b. Second-pass confirmations (direct site checks, 2 Dec 2026 — FINAL)

Source: `top-brands-research.md` §H (nike.com + farfetch.com homepages
fetched as text; Gucci/Zara/SSENSE/ASOS via search-result text). These are
final V4 decisions — no further questions on them:
1. **Hero CTA stays fixed/visible on scroll on mobile** (Gucci heatmap
   lesson: the banner button stays fixed so the customer always sees it).
2. **Footer mega-menu gains sub-categories** under each of the 7 categories
   (Farfetch depth in miniature — 830+ links is a multi-brand scale;
   VELORA mirrors the structure, not the count).
3. **New small feature: Styling Appointment request** in Client Care
   (Gucci "Book an Appointment" lesson) — request form stored locally,
   honest "request received" status, never a fake confirmed booking.
4. **"Corner Shops" curated tiles + Stories/lookbook** kept as planned
   (Zara lesson); perks strip keeps Zara's four promises: New Arrivals,
   Quality First, Easy Returns, Fast Delivery.
5. **Countdown keeps a real end date/time** (SSENSE lesson: "ends Feb 27,
   11:59PM EST") — never an evergreen fake timer.
6. **"For You / Recently viewed" personalisation stays** (ASOS lesson);
   homepage weight target ≤ ~400 KB excluding product images (target, not
   a claim); no ML personalisation in V4 (out of scope).
7. **No change to palette/typography:** Nike (bold sans, black/white),
   SSENSE (spare, neutral), Farfetch (editorial tiles) all confirm the
   restrained Ivory–Gold + Marcellus/Cormorant Garamond/Jost direction.
   The research converges — decisions in §1–2 are FINAL.

## 6c. Deep-dive confirmations (§I — 6 luxury + 9 mass-market, 2 Dec 2026 — FINAL)

Source: `top-brands-research.md` §I. These confirm §1–2 and §6b and add
three honest corrections — no palette/typography change:
1. **No sale/countdown banner on any fetched official luxury homepage
   (2 Dec 2026); LV states it never has sales.** V4's countdown stays a
   restrained, real-dated Private Sale band only — never evergreen, never
   the hero message.
2. **Circular category elements were NOT observed on any of the 6 luxury
   houses or 9 mass-market brands** (rectangular image cards / text strips
   instead). V4 keeps circular categories ONLY because the user explicitly
   asked for them — a user requirement, not a brand-observed pattern.
3. **Product-page template is identical across all 9 mass-market brands:**
   gallery left, buy-box right (price, was-price, size, colour, Add to
   Bag, delivery estimate, returns) → Details & care / Size & fit / Size
   guide → Complete-the-Look / You May Also Like → Reviews. V4's product
   page follows exactly this order.
4. **Fit confidence everywhere** (model height + size worn, size guide +
   international conversion, "true to size" verdict, Fit Assistant-style
   recommender) and **reviews as a conversion block** (stars, % recommend,
   fit/quality/comfort sub-ratings, verified-purchaser, customer photos)
   are now required V4 product-page elements (ASOS/Nordstrom/Revolve).
5. **Urgency without a live countdown:** "Only 1 left", "X people viewing
   now", "Only a few left" — V4 uses these stock/view cues; no invented
   live countdown on any brand was observed.
6. **Website fonts observed (secondary, Enrichr Nov 2026):** Gucci Sans
   Pro, LV/Avenir, Chanel ABChanel, Prada GT America — all bespoke sans;
   V4 keeps Jost (body/UI) + Marcellus/Cormorant (display/editorial) as
   the closest open equivalents; no gold-dominant theming was observed on
   the six luxury houses (monochrome base, colour from photography).

## 7. Backend plan (V4 — local first, then platform mapping)

**Phase A — local (Antigravity, static + Node):**
- `data/products.json` — 50 products (source of truth for the demo).
- Node + Express API (`server/`) + SQLite (`velora.db`): tables `products`,
  `users`, `orders`, `order_items`, `cart_items`, `newsletter`, `back_in_stock`.
- Endpoints: `GET /api/products` (filter/sort/paginate),
  `GET /api/products/:id`, `POST /api/cart`, `POST /api/orders`,
  `GET /api/orders/:id` (tracking), `POST /api/auth/register|login` (demo),
  `POST /api/newsletter`, `POST /api/notify`. No real payments in Phase A —
  checkout records an order with status `pending` and says so honestly.
- Cart persists (localStorage in static build → server cart in Phase A).

**Phase B — WordPress / WooCommerce mapping:**
- Theme = V4 design as a WP theme (PHP templates): `archive-product.php`
  (Shop), `single-product.php` (Product), `cart.php`, `checkout.php`,
  `my-account.php`; WooCommerce hooks for swatches/size guide (product
  attributes), Elementor/Gutenberg sections for hero/lookbook; WP REST or
  wc/store API replaces the Node API; products imported from
  `data/products.json` via CSV/WP All Import format.

**Phase C — Shopify mapping:**
- Liquid theme (Online Store 2.0): sections for hero, circular categories,
  product grid, lookbook, footer; `templates/product.json`,
  `templates/collection.json`, `templates/cart.json`;
  `settings_schema.json` for colours/fonts (same tokens); Shopify's native
  cart/checkout/payments replace the demo checkout — never re-implement
  checkout.

## 8. Acceptance checklist (V4 — every item must pass)

- [ ] No "selling machine" / comparison-table / theme-pitch copy anywhere
      (search the built files for `template`, `selling machine`, `$59`).
- [ ] 50 products render; Shop shows 16 per page; Load More + pagination work.
- [ ] Every product has name, price, image, rating, colours.
- [ ] Header 64 px desktop / 56 px mobile, sticky; marquee scrolls.
- [ ] No horizontal overflow at 360 px, 768 px, 1280 px.
- [ ] All 11 views open; cart → checkout → order confirmation works;
      order number opens in tracking.
- [ ] Cart persists after reload (localStorage or backend).
- [ ] Quick View, wishlist, compare, Fit Finder, bundle discount, currency
      switch, promo VELORA10 all still work.
- [ ] No fake success: no fake payment confirmation, no fake order status.
- [ ] Footer complete on every view; newsletter validates email.
- [ ] Styling Appointment request form stores the request and shows an
      honest "request received" status (never a fake confirmed booking).
- [ ] Hero CTA stays visible on scroll on mobile; footer mega-menu shows
      sub-categories under all 7 categories; countdown shows a real end date.
