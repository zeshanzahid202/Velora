# VELORA ChatGPT Desktop Prompt

Ye file ChatGPT Desktop (work / coding mode) ke liye hai, Antigravity ke liye nahi. Is mein **ek hi prompt** hai — lekin is dafa prompt ki sab se pehli aur sab se sakht hidayat **safety** hai: ChatGPT pehle purane project ka backup banayega, phir sirf ek copy par kaam karega. Asal project ko wo haath nahi lagayega, kuch delete ya overwrite nahi karega, aur har bare step se pehle ruk kar report dega. Is liye agar build kharab bhi ho jaye, to purana project bilkul mehfooz rahega.

---

## Pehle ye karo — files tayyar rakho

Prompt paste karne se pehle ChatGPT Desktop ko purana project dena zaroori hai, warna wo nayi jagah se shuru kar dega aur purana kaam zaya hoga.

1. ChatGPT Desktop kholo, work / coding mode on karo, aur ek naya task / conversation shuru karo.
2. Apna mojooda VELORA project folder select karo (jis folder mein V3 wali files hain). Agar folder select nahi ho raha, to ye files attach karo:
   - `Velora_V3_Source.zip` — purana V3 source, yahi asal base hai
   - `Velora_Antigravity_Package.zip` — is ke andar V4 plan, research aur spec hai
   - `V4-REDESIGN-PLAN.md` aur `top-brands-research.md` — agar alag se attach ho saken
3. Neeche wala poora prompt ek hi dafa copy karke paste kar do. Prompt do hisson mein hai hi nahi — ek hi block hai.
4. ChatGPT pehle sirf **backup report** dega (Phase 0). Jab wo confirm kare ke backup ban gaya hai aur verify ho gaya hai, tab hi use aage barhne do. Agar wo bina backup ke code likhna shuru kar de, to foran roko aur kaho: "Stop. Pehle Phase 0 ka backup complete karo."

---

## Copy from here — the single prompt for ChatGPT Desktop

```text
You are working on my existing project VELORA — a premium luxury
fashion e-commerce website / theme. This project already exists and
already works. Your job is to upgrade it to the final version
described below WITHOUT breaking, losing or overwriting anything
that already exists.

Read the SAFETY RULES first. They override everything else in this
prompt. If any instruction below conflicts with a safety rule, the
safety rule wins.

==================================================
SAFETY RULES — READ FIRST, FOLLOW ALWAYS
==================================================
S1. BACKUP BEFORE ANYTHING. Before you edit, create, move or
    delete a single file, make a complete backup of the entire
    existing project:
    - Copy the whole project folder to a new folder named
      VELORA-BACKUP-YYYYMMDD-HHMM (use the actual date and time).
    - Also create a ZIP of that backup folder with the same name.
    - Then VERIFY the backup: list the backup's files, count them,
      and compare the count and total size with the original.
      Report both numbers to me.
    - If the backup cannot be made or verified, STOP completely.
      Do not touch the project. Tell me what failed.

S2. WORK ONLY ON A COPY. Never edit the original project folder.
    Create a working copy named VELORA-FINAL next to the original
    and do all building inside VELORA-FINAL only. The original
    folder and the backup folder are read-only for you.

S3. NO DELETION. Do not delete any file or folder — not from the
    original, not from the backup, and not from the working copy
    unless I approve it first. If you think a file should be
    removed, list it, say why, and wait for my approval.
    Never run destructive commands: no rm -rf, no del /s, no
    git reset --hard, no git clean, no force push, no overwriting
    a file with an empty or placeholder version.

S4. NO SILENT OVERWRITES. Before you replace the contents of any
    existing file in the working copy, save its old version inside
    VELORA-FINAL/.previous/ with the same relative path, so any
    single file can be restored on its own.

S5. CHECKPOINTS. Work in the phases listed at the end of this
    prompt. At the end of each phase, STOP and report: what you
    changed, which files you created or modified, and what you
    tested. Wait for my "continue" before starting the next phase
    if a phase involved deleting, moving or restructuring files.

S6. IF SOMETHING BREAKS, STOP. If a build fails, a page stops
    loading, or a test fails, do not keep guessing and do not
    rewrite large parts to hide the error. Stop, tell me exactly
    what broke and what you changed just before it, and remind me
    that the verified backup from S1 exists and where it is.

S7. NO SECRETS, NO FAKE DATA. Do not hard-code any password, API
    key or payment credential. Do not invent a domain, email,
    phone number, social link, client or testimonial. Where real
    detail was not provided, leave a clearly marked blank.

S8. KEEP A CHANGE LOG. Maintain CHANGELOG.md inside VELORA-FINAL:
    every file created, modified or proposed for deletion, with
    the phase number and a one-line reason. Update it every phase.

When the backup (S1) is verified and the working copy (S2) exists,
report "BACKUP VERIFIED" with the backup folder name, the ZIP name,
the file count and the size — then wait for my go-ahead.

==================================================
1. LOCKED DECISION — IVORY THEME IS FINAL
==================================================
The Ivory theme is final and locked. Do not change it, do not
offer another colour theme, and do not use emerald, teal, green
or any dark luxury theme.

Final palette — use exactly these colours, nothing else:
- Ivory (primary background): #FAF7F2
- Ink (text / dark sections): #131109
- Gold (primary accent): #A9853F
- Gold Bright (hover / highlights): #C9A86A
- Blush (soft accent / sale / badges): #E8CFC4
- Cards: #FFFFFF on Ivory; muted text is Ink at 60% opacity

Final typography — use exactly these fonts, nothing else:
- Headings / display: Marcellus
- Editorial serif accents: Cormorant Garamond
- Body / UI / buttons / navigation: Jost

Look rule: a Rs 10 product placed on this site must look like a
Rs 10,000 product. Quiet luxury, big imagery, generous white
space, no clutter, no cheap gradients, no stock-template look.

==================================================
2. HERO — COMPLETE REDESIGN, FROM ZERO
==================================================
In the working copy only, replace the old hero completely —
do not tweak or restyle it. New hero from zero:

- Full-viewport editorial hero on Ivory: one huge fashion image,
  one message only, one primary CTA only — "Shop New Arrivals".
- Oversized Marcellus headline, minimum 64px on desktop, with one
  word in Cormorant Garamond italic in Gold.
- A small glassmorphism card floating over the hero image with
  one featured product — name, price, "Add to Bag" — and that
  button must actually add that product to the cart.
- Subtle parallax on scroll, slow fade-up reveal for headline
  lines, a thin Gold rule that draws itself under the headline.
- Below the hero, a scrolling marquee strip (28–32px, Ink
  background, Ivory text): "Free shipping over $150 • Easy 30-day
  returns • Authenticity guaranteed • New drops every Friday",
  repeating, pausing on hover.
- No countdown and no discount shouting inside the hero. Sale
  lives in its own section lower on the page.
- Mobile hero: image first, headline below, CTA full width,
  nothing overlapping the product image.

==================================================
3. SCALE — 11 VIEWS, 50 PRODUCTS
==================================================
Build all 11 views as real, separate views (SPA views or pages):
1. Home            7. Compare
2. Shop            8. Lookbook — AW26 editorial
3. Product         9. Atelier — About / brand story
4. Cart           10. Help — FAQ, Shipping, Returns, Order Tracking
5. Checkout       11. Account — sign in / register UI, orders,
6. Wishlist           addresses, wishlist

Products: a catalogue of 50 products, each with real name, price,
category, colours, sizes, stock and rating:
- Women: 12   - Perfume: 6   - Shoes: 6    - Jewelry: 5
- Men: 10     - Watches: 6   - Bags: 5

Shop grid: 4 per row on desktop, 16 products per page, then a
working "Load More" / pagination. No empty or placeholder page.

==================================================
4. HEADER, NAVIGATION AND FOOTER
==================================================
- Slim sticky header: 64px desktop, 56px mobile — never taller.
  Light glassmorphism on scroll (Ivory at 85% + blur), thin Gold
  bottom border, logo left/centre, icons right: Search, Account,
  Wishlist with count, Bag with count.
- Above it, the scrolling marquee top bar from Section 2.
- Mega menu for Women and Men: category columns, one featured
  image, "Shop All" — hover on desktop, tap on mobile.
- Mobile: full-screen menu drawer, one-thumb friendly.
- Luxury mega footer on Ink: giant VELORA wordmark, Shop / Help /
  Company columns, newsletter, payment icons, customer-trust
  column (shipping, returns, authenticity, secure checkout),
  copyright line. No filler text anywhere.

==================================================
5. ALL 60 FEATURES — EVERY ONE MUST ACTUALLY WORK
==================================================
Header and discovery:
1.  Slim glass sticky header (Section 4)
2.  Scrolling announcement marquee, pauses on hover
3.  Mega menu with featured image
4.  Full-screen search overlay — live results as you type
5.  Trending searches + recent searches in the search overlay
6.  Currency switcher USD / PKR / EUR / GBP — every price on the
    whole site converts live, including cart and checkout
7.  Advanced shop filters: category, colour, size, price range
8.  Sort: Featured, Price low–high, Price high–low, Newest, Rating
9.  Circular category rail on Home — Women, Men, Perfume,
    Watches, Shoes, Bags, Jewelry as round image circles

Home and merchandising:
10. Brand-new hero (Section 2) with working glass product card
11. New Arrivals section — horizontal scroll / carousel
12. Bestsellers section
13. Private Sale section lower on the page, live countdown, and
    prices that match the real discounts shown
14. Perfume spotlight banner (editorial, full-width image)
15. Watches spotlight banner (editorial, full-width image)
16. Shop the Look — image hotspots, "Add Full Look" adds every
    piece in the look to the bag at once
17. Bundle Builder — pick any 3 pieces, 15% off automatically
18. Shoppable social gallery — tapping a photo opens the product
19. Reviews wall on Home — real review cards with stars
20. Newsletter section with validation and a success state
21. Live-activity popups (configurable, easy to turn off)
22. Scroll reveal, parallax, image hover zoom — smooth 60fps

Product and shopping:
23. Product cards: hover second image, Quick View, wishlist
    heart, colour dots, rating stars, sale / new badges
24. Quick View modal — swatches, size chips, quantity, Add to
    Bag, link to the full product page
25. Full product page: gallery with thumbnails, zoom on hover /
    tap, video slot if a video URL exists
26. Colour swatches and size chips update price / image / stock
27. Size Guide — full measurement table in a modal
28. Fit Finder — height / fit preference in, one recommended
    size out, with a clear reason
29. Fit confidence note on every apparel product, from its data
30. Low-stock urgency bar — only when real stock is low
31. Sticky Add-to-Bag bar appears on product page scroll
32. Product reviews — list, average, breakdown, "Write a review"
    form with validation
33. Product FAQ accordion — shipping, returns, authenticity
34. Back-in-stock "Notify Me" form for out-of-stock sizes
35. Recently Viewed row — remembers the last products opened
36. Related Products / "Complete the Look" row
37. Product Compare — up to 3 products, compare tray, full
    side-by-side table (price, rating, colours, sizes, stock)
38. Wishlist — hearts everywhere, dedicated page, header count,
    "Move to Bag" for every item
39. Gift Wrap option in cart (+$8) included correctly in totals
40. Loyalty points shown on product and cart ("Earn 120 points")

Cart, checkout and account:
41. Mini cart drawer — quantity +/-, remove, subtotal
42. Full Cart page — same cart state as the drawer, always synced
43. Free-shipping progress bar in drawer and cart page
44. Promo codes that really work (VELORA10 = 10% off) with
    success and error states
45. Cart persists on reload (localStorage now, API later)
46. Multi-step Checkout: Information, Shipping, Payment — Card /
    PayPal / Cash on Delivery, full form validation
47. Checkout is clearly labelled DEMO payment — never pretend a
    real payment was charged
48. Order confirmation page with a generated order number; the
    cart clears only after the order is placed
49. Order Tracking tool in Help — order number in, status
    timeline out
50. Account view — sign in / register UI, order history, saved
    addresses, wishlist shortcut
51. Gift Card purchase UI — amount picker, recipient fields,
    validation
52. Toast notifications for add-to-bag, wishlist, promo, errors
53. Empty states with a CTA — cart, wishlist, search, compare
54. Loading skeletons for the shop grid while products load

Trust, quality and growth:
55. Trust block before price / checkout: secure checkout, easy
    30-day returns, authenticity guaranteed
56. Store / contact strip — no invented address, phone or email;
    leave a clearly marked blank if not provided
57. SEO: semantic HTML, unique title / meta per view, Product
    and FAQ JSON-LD schema
58. Accessibility: keyboard navigation, visible focus states,
    aria labels, sufficient contrast
59. Performance: lazy-loaded images, responsive image sizes,
    no layout shift, fast first paint
60. Fully responsive at 360px, 768px, 1024px, 1440px — test
    every view at every width, nothing overlaps or overflows

==================================================
6. UNIQUE SELLING POINT — READ THIS CAREFULLY
==================================================
VELORA's USP, for the shopper, is this one promise:

"Luxury that fits, arrives and feels certain — before you pay."

Prove it everywhere: Fit Finder and fit confidence before
buying, Shop the Look and Bundle Builder instead of lonely
product grids, honest stock and honest reviews, trust before
price, a checkout that never surprises the buyer.

Show the USP on the storefront ONLY as shopper value, in the
customer's voice, for example: "Fitted, not guessed. Curated
looks, honest stock, easy returns — luxury without the
guesswork."

STRICT RULE: never put theme-selling copy anywhere a visitor can
see. No "buy this theme", no "selling machine", no comparison
against other themes, no mention that this site was built to be
sold. The visitor must only ever see a real luxury fashion
store. The 60 features are the selling point — proved by
working, not by talking about them on the page.

==================================================
7. 100x UPGRADE — LOOK AND COPY
==================================================
- A 100x upgrade, not a polish: new hero, new section rhythm
  (editorial banner, grid, look, banner, reviews — never the
  same block twice in a row), bigger images, bigger type.
- Rewrite ALL copy in a luxury store voice: short, confident,
  benefit-led. No filler, no lorem ipsum, no repeated headings.
- Sale copy must match real prices: if a badge shows a
  percentage, the product data must show exactly that discount.
- Every button, link, tab, filter, swatch and icon must do
  something real. A dead control is a failed build.
- Perfume and Watches get the same premium treatment as
  clothing — they are not side items.

==================================================
8. BACKEND — PHASE A NOW, B AND C AS PLANS ONLY
==================================================
Phase A (build now, inside VELORA-FINAL):
- Node.js + Express + SQLite backend with REST APIs for:
  products, categories, cart, orders, promo codes, wishlist,
  newsletter, order tracking.
- Seed the backend with the same 50 products as the frontend.
- Frontend reads products from the API, with the local data file
  as fallback. Placing an order saves it and returns the order
  number used on the confirmation page and in Order Tracking.
- Simple protected admin route to list products and orders.
  Credentials only via environment variables — never hard-coded.

Phase B (structure for it, do not fake it): map the same data
model to WordPress + WooCommerce in the README.
Phase C (plan only): Shopify Liquid port plan in the README.

Never claim Phase B or C is built when only Phase A exists.

==================================================
9. WORK IN PHASES — WITH CHECKPOINT REPORTS
==================================================
Follow the safety rules at every phase. End each phase with a
short report (S5) and an updated CHANGELOG.md (S8).

Phase 0 — Backup and working copy (S1 + S2). Report "BACKUP
  VERIFIED" with folder name, ZIP name, file count and size.
  Do not write any project code in this phase.
Phase 1 — Audit: list the existing project's files, pages,
  products and features as they are now, and map what is missing
  against Sections 3 and 5. Report the gap list before building.
Phase 2 — Data and backend Phase A (Section 8).
Phase 3 — Home with the new hero (Section 2), header and footer
  (Section 4).
Phase 4 — Shop, Product, Cart, Checkout, Wishlist, Compare.
Phase 5 — Lookbook, Atelier, Help, Account, remaining features.
Phase 6 — Full test pass against Section 10. Report every item
  as PASS or FAIL with evidence. Fix FAILs inside VELORA-FINAL
  only, then re-test and report again.

==================================================
10. DEFINITION OF DONE — ALL 13 MUST PASS
==================================================
[ ] Backup verified (Phase 0) and original folder untouched
[ ] Ivory palette and the 3 final fonts everywhere, no other theme
[ ] Hero is the new design from Section 2 — no trace of old hero
[ ] Header slim (64px / 56px) and the top marquee scrolls
[ ] All 11 views open and work, none is a placeholder
[ ] 50 products listed, shop shows 16 per page with Load More
[ ] All 60 features in Section 5 tested one by one and working
[ ] Cart survives reload; drawer, cart page, checkout stay synced
[ ] A full test order goes Home, Shop, Product, Add to Bag,
    Checkout, Confirmation — and its number tracks in Help
[ ] Currency switcher converts every price; bundle 15% and gift
    wrap $8 totals are mathematically correct
[ ] No theme-selling copy visible anywhere on the storefront
[ ] No dead button, no lorem ipsum, no invented contact detail
[ ] Responsive pass at 360 / 768 / 1024 / 1440px, and backend
    Phase A runs, seeds 50 products and saves a real order

Final deliverables, all inside VELORA-FINAL: full source code
(frontend + Phase A backend), the 50-product data file,
CHANGELOG.md, README (how to run frontend and backend,
environment variables, Phase B WooCommerce map, Phase C Shopify
plan, and the rollback instructions from the Safety Rules), and
PAGES.md listing every view and what works on it.

Start now with Phase 0 only: backup, verify, working copy,
report. Then wait for my "continue".
```

---

## Jab build wapas aaye — ye check karna hai

1. Sab se pehle ye confirm karo ke ChatGPT ne asal mein `VELORA-BACKUP-...` folder aur us ki ZIP banayi thi, aur ke naya kaam sirf `VELORA-FINAL` folder ke andar hai. Agar kaam asal folder mein ho gaya ho, to wahi se ruk jao — pehle backup se asal folder wapas lao (neeche rollback dekho).
2. `VELORA-FINAL` ke andar `CHANGELOG.md` kholo — har phase mein kya change hua, wahan likha hona chahiye. Jo change wahan nahi, wo sawal ke laiq hai.
3. Prompt ke Section 10 wali 13-item checklist ek ek karke test karo — khaas tor par: naya hero, 50 products, cart reload par mehfooz, full test order aur us ka tracking number, aur currency switcher.
4. Storefront par kahin "buy this theme" type copy to nahi — ye USP wali sakht rule thi.

## Agar kuch kharab ho jaye — rollback

Purana project mehfooz hai, ghabrana nahi hai:

1. `VELORA-FINAL` folder ko side par kar do (delete karne ki zaroorat nahi).
2. `VELORA-BACKUP-...` wali ZIP ko ek nayi jagah extract karo — wahi tumhara purana, chalta hua project hai, bilkul waisa jaisa backup se pehle tha.
3. ChatGPT ko naya task do to use saaf kaho ke wo pehle wali ghalti repeat na kare aur sirf nayi copy par kaam kare.

Ye final version hai. Is build ke verify hone ke baad hi theme ki selling wali mails wala step shuru hoga.
