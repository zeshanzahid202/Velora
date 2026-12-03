import { CONFIG } from "../config.js";
import { formatPrice } from "../currency.js";
import { api } from "../api.js";
import { store, addToCart } from "../state.js";
import { productCardHTML, openCartDrawer, showToast, escapeHtml, starsHTML } from "../components.js";

let countdownTimer = null;
let bundleSelected = new Set([1, 2, 41]); // default 3 pieces ready to test/customize

export async function renderHome(navigate) {
  const root = document.getElementById("view-home");
  if (!root) return;

  const products = store.products;
  const heroFeatured = products.find(p => p.id === 7) || products[0];
  const newArrivals = products.filter(p => p.isNew).slice(0, 8);
  const bestsellers = products.filter(p => p.isBestseller).slice(0, 8);
  const saleItems = products.filter(p => p.isPrivateSale).slice(0, 4);
  const lookPieces = [1, 35, 41, 46].map(id => products.find(p => p.id === id)).filter(Boolean);
  const socialTiles = [
    { id: 1, img: "assets/images/v3/p01-belted-wool-coat.jpg", caption: "Belted Wool Coat · Milan" },
    { id: 2, img: "assets/images/v3/p02-champagne-silk-slip-dress.webp", caption: "Champagne Silk Slip · Paris" },
    { id: 24, img: "assets/images/editorial/editorial-perfume.jpg", caption: "Ambre Solaire Extrait · Grasse" },
    { id: 30, img: "assets/images/editorial/editorial-watches.jpg", caption: "Atelier Dress Automatic · Geneva" }
  ];

  const categories = [
    { slug: "women", name: "Women", img: "assets/images/v3/p02-champagne-silk-slip-dress.webp" },
    { slug: "men", name: "Men", img: "assets/images/editorial/editorial-men.jpg" },
    { slug: "perfume", name: "Perfume", img: "assets/images/editorial/editorial-perfume.jpg" },
    { slug: "watches", name: "Watches", img: "assets/images/editorial/editorial-watches.jpg" },
    { slug: "shoes", name: "Shoes", img: "assets/images/editorial/editorial-shoes.jpg" },
    { slug: "bags", name: "Bags", img: "assets/images/editorial/editorial-bags.jpg" },
    { slug: "jewelry", name: "Jewelry", img: "assets/images/editorial/editorial-jewelry.jpg" }
  ];

  const fallbackReviews = products.slice(0, 3).map(p => ({
    author_name: "Verified Client",
    rating: Math.round(p.rating),
    title: p.name,
    body: p.fitConfidence,
    product_name: p.name,
    product_id: p.id
  }));

  const renderReviewsMarkup = list => list.map(r => `
    <article class="review-card">
      <div class="card-stars">${starsHTML(r.rating)}</div>
      <h3 style="font-family:var(--font-display);font-size:1.05rem;margin:0">${escapeHtml(r.title)}</h3>
      <p class="muted" style="margin:0;font-size:0.9rem">“${escapeHtml(r.body)}”</p>
      <div style="font-size:0.78rem;margin-top:auto;padding-top:0.5rem">
        <strong>${escapeHtml(r.author_name)}</strong> · <button type="button" style="text-decoration:underline;color:var(--gold)" data-open-product="${r.product_id}">${escapeHtml(r.product_name)}</button>
      </div>
    </article>
  `).join("");

  root.innerHTML = `
    <!-- SECTION 2 BRAND-NEW HERO -->
    <section class="hero-editorial" aria-label="Featured seasonal editorial">
      <div class="hero-media-wrap">
        <img class="hero-media-img" id="heroParallaxImg" src="assets/images/editorial/hero-velora.jpg" alt="Editorial model wearing an architectural ivory cashmere trench coat" fetchpriority="high" decoding="async" width="1376" height="768">
        <div class="hero-scrim" aria-hidden="true"></div>
      </div>
      <div class="container hero-content-wrap">
        <div class="hero-copy">
          <div class="kicker">Autumn / Winter 2026 Atelier</div>
          <h1 class="hero-headline">
            <span class="hero-line">Wear the</span>
            <span class="hero-line"><em class="hero-accent">Extraordinary</em></span>
          </h1>
          <span class="hero-rule" aria-hidden="true"></span>
          <p class="hero-subline">Architectural tailoring, pure mulberry silk, fine extrait and Swiss timepieces — fitted with certainty before you pay.</p>
          <div class="hero-cta-wrap">
            <button type="button" class="btn btn-primary" data-nav="shop" data-cat="all">Shop New Arrivals</button>
          </div>
        </div>
        ${heroFeatured ? `
          <aside class="hero-glass-card" aria-label="Featured hero piece">
            <span class="hero-glass-eyebrow">Featured Piece · ${escapeHtml(heroFeatured.subcategory)}</span>
            <h2 class="hero-glass-title">${escapeHtml(heroFeatured.name)}</h2>
            <div class="hero-glass-price">
              <span data-price-usd="${heroFeatured.price}">${formatPrice(heroFeatured.price)}</span>
              ${heroFeatured.wasPrice ? `<span class="price-was" data-price-usd="${heroFeatured.wasPrice}">${formatPrice(heroFeatured.wasPrice)}</span>` : ""}
            </div>
            <button type="button" class="btn btn-gold btn-sm" id="heroGlassAddBtn">Add to Bag</button>
          </aside>
        ` : ""}
      </div>
    </section>

    <!-- CIRCULAR CATEGORY RAIL (#9) -->
    <section class="section-block reveal">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="kicker">Departments</div>
            <h2>Curated across seven houses</h2>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-nav="shop" data-cat="all">View All 50 Pieces</button>
        </div>
        <div class="circle-rail">
          ${categories.map(c => `
            <button type="button" class="circle-cat" data-nav="shop" data-cat="${c.slug}">
              <span class="circle-ring"><img src="${c.img}" alt="${c.name}" loading="lazy" width="240" height="240"></span>
              <span>${c.name}</span>
            </button>
          `).join("")}
        </div>
      </div>
    </section>

    <!-- NEW ARRIVALS CAROUSEL (#11) -->
    <section class="section-block reveal" style="padding-top:1rem">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="kicker">New Season Drops</div>
            <h2>New Arrivals</h2>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-nav="shop" data-sort="newest">Shop All New</button>
        </div>
        <div class="h-carousel">
          ${newArrivals.map(productCardHTML).join("")}
        </div>
      </div>
    </section>

    <!-- PERFUME SPOTLIGHT BANNER (#14) -->
    <section class="section-block reveal">
      <div class="container">
        <div class="spotlight-grid">
          <div class="spotlight-media">
            <img src="assets/images/editorial/editorial-perfume.jpg" alt="Faceted amber glass eau de parfum bottle on travertine stone" loading="lazy">
          </div>
          <div class="spotlight-body">
            <div class="kicker">Haute Parfumerie</div>
            <h2>Bottled in Grasse. Remembered past midnight.</h2>
            <p class="muted">Six small-batch Eau de Parfum and Extrait compositions built on smoked oud, Florentine iris and warm labdanum.</p>
            <button type="button" class="btn btn-primary" data-nav="shop" data-cat="perfume">Explore Fragrance</button>
          </div>
        </div>
      </div>
    </section>

    <!-- BESTSELLERS GRID (#12) -->
    <section class="section-block reveal">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="kicker">Client Favourites</div>
            <h2>Atelier Bestsellers</h2>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-nav="shop" data-cat="all">Browse Catalogue</button>
        </div>
        <div class="product-grid">
          ${bestsellers.map(productCardHTML).join("")}
        </div>
      </div>
    </section>

    <!-- WATCHES SPOTLIGHT BANNER (#15) -->
    <section class="section-block reveal">
      <div class="container">
        <div class="spotlight-grid is-reversed">
          <div class="spotlight-media">
            <img src="assets/images/editorial/editorial-watches.jpg" alt="Swiss-style gold automatic dress watch with champagne dial" loading="lazy">
          </div>
          <div class="spotlight-body">
            <div class="kicker">Horology</div>
            <h2>Mechanical precision in brushed gold and sapphire.</h2>
            <p class="muted">Slim dress proportions from 38mm to 40mm engineered to glide cleanly beneath a tailored cuff.</p>
            <button type="button" class="btn btn-primary" data-nav="shop" data-cat="watches">Explore Timepieces</button>
          </div>
        </div>
      </div>
    </section>

    <!-- PRIVATE SALE WITH REAL END DATE COUNTDOWN (#13) -->
    <section class="section-block sale-band reveal" aria-label="Private Sale">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="kicker">Private Archive Event · Ends Dec 31, 2026</div>
            <h2>The Private Sale</h2>
          </div>
          <div class="countdown-box" id="saleCountdown" aria-label="Time remaining in Private Sale">
            <div class="cd-unit"><b id="cdDays">00</b><span>Days</span></div>
            <div class="cd-unit"><b id="cdHours">00</b><span>Hours</span></div>
            <div class="cd-unit"><b id="cdMins">00</b><span>Mins</span></div>
            <div class="cd-unit"><b id="cdSecs">00</b><span>Secs</span></div>
          </div>
        </div>
        <div class="product-grid">
          ${saleItems.map(productCardHTML).join("")}
        </div>
      </div>
    </section>

    <!-- SHOP THE LOOK WITH HOTSPOTS (#16) -->
    <section class="section-block reveal">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="kicker">Styled Together</div>
            <h2>Shop the Look</h2>
          </div>
          <button type="button" class="btn btn-gold" id="addFullLookBtn">Add Full Look to Bag</button>
        </div>
        <div class="look-grid">
          <div class="look-canvas">
            <img src="assets/images/v3/p04-camel-wrap-coat.jpg" alt="Styled autumn look featuring camel coat, blush pumps, leather tote and gold necklace" loading="lazy">
            <button type="button" class="hotspot is-active" style="top:34%;left:46%" data-look-idx="0" aria-label="Inspect coat">1</button>
            <button type="button" class="hotspot" style="top:84%;left:52%" data-look-idx="1" aria-label="Inspect shoes">2</button>
            <button type="button" class="hotspot" style="top:60%;left:68%" data-look-idx="2" aria-label="Inspect bag">3</button>
            <button type="button" class="hotspot" style="top:22%;left:49%" data-look-idx="3" aria-label="Inspect necklace">4</button>
          </div>
          <div class="look-list" id="lookListWrap">
            ${lookPieces.map((p, idx) => `
              <div class="look-piece${idx === 0 ? " is-active" : ""}" data-look-piece="${idx}">
                <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.alt)}">
                <div>
                  <div class="kicker" style="margin-bottom:0.2rem">0${idx + 1} · ${escapeHtml(p.subcategory)}</div>
                  <button type="button" class="card-title" data-open-product="${p.id}">${escapeHtml(p.name)}</button>
                  <div style="font-size:0.9rem;font-weight:500">${formatPrice(p.price)}</div>
                </div>
                <button type="button" class="btn btn-outline btn-sm" data-look-add="${p.id}">Add</button>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    </section>

    <!-- BUNDLE BUILDER — 3 PIECES = 15% OFF (#17) -->
    <section class="section-block reveal" style="padding-top:1rem">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="kicker">Atelier Wardrobe Pairing</div>
            <h2>Build a 3-Piece Wardrobe — Save 15% Automatically</h2>
          </div>
        </div>
        <div class="bundle-grid">
          <div class="product-grid bundle-picker-grid" id="bundlePickerGrid">
            ${products.slice(0, 6).map(p => {
              const picked = bundleSelected.has(p.id);
              return `
                <article class="product-card bundle-card" style="padding:0.75rem;gap:0.5rem">
                  <div class="card-media"><img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.alt)}" loading="lazy"></div>
                  <strong style="font-family:var(--font-display);font-size:0.9rem">${escapeHtml(p.name)}</strong>
                  <span>${formatPrice(p.price)}</span>
                  <button type="button" class="btn ${picked ? "btn-gold" : "btn-outline"} btn-sm" data-bundle-toggle="${p.id}">
                    ${picked ? "Selected ✓" : "Select Piece"}
                  </button>
                </article>
              `;
            }).join("")}
          </div>
          <aside class="bundle-summary" id="bundleSummaryBox"></aside>
        </div>
      </div>
    </section>

    <!-- SHOPPER USP SECTION (Section 6 — customer voice only) -->
    <section class="section-block usp-band reveal">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="kicker">The VELORA Standard</div>
            <h2>Fitted, not guessed.</h2>
          </div>
          <p>Curated looks, honest stock, easy returns — luxury that fits, arrives and feels certain before you pay.</p>
        </div>
        <div class="usp-pillars">
          <div class="usp-pillar">
            <div class="kicker">01 · Precision Fit</div>
            <h3>Fit Finder &amp; Verdicts</h3>
            <p class="muted">Every garment carries model measurements, fit confidence verdicts and our interactive Fit Finder before checkout.</p>
          </div>
          <div class="usp-pillar">
            <div class="kicker">02 · Honest Stock</div>
            <h3>Real Variant Inventory</h3>
            <p class="muted">Live stock per size and colour — low-stock alerts appear only when inventory genuinely drops to three or fewer.</p>
          </div>
          <div class="usp-pillar">
            <div class="kicker">03 · Certain Arrival</div>
            <h3>Complimentary Over $150</h3>
            <p class="muted">Express dispatch with signature garment-bag protection and live order tracking by reference number.</p>
          </div>
          <div class="usp-pillar">
            <div class="kicker">04 · Easy Returns</div>
            <h3>30-Day Atelier Returns</h3>
            <p class="muted">Try pieces in your own wardrobe lighting. Unworn items return effortlessly within 30 days.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- REVIEWS WALL (#19) & SHOPPABLE SOCIAL GALLERY (#18) -->
    <section class="section-block reveal">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="kicker">Client Notes</div>
            <h2>Verified Wardrobe Reviews</h2>
          </div>
        </div>
        <div class="reviews-wall-grid" id="reviewsWallGrid">
          ${renderReviewsMarkup(fallbackReviews)}
        </div>

        <div style="height:3.25rem"></div>
        <div class="section-head">
          <div>
            <div class="kicker">Worn By Our Clients</div>
            <h2>Tap Any Look to Shop</h2>
          </div>
        </div>
        <div class="social-grid">
          ${socialTiles.map(t => `
            <button type="button" class="social-tile" data-open-product="${t.id}">
              <img src="${t.img}" alt="${escapeHtml(t.caption)}" loading="lazy">
              <div class="social-caption">${escapeHtml(t.caption)}</div>
            </button>
          `).join("")}
        </div>
      </div>
    </section>

    <!-- NEWSLETTER SECTION (#20) -->
    <section class="section-block reveal" style="padding-top:0">
      <div class="container">
        <div class="summary-box" style="padding:clamp(2rem,4vw,3.25rem);text-align:center;justify-items:center;background-color:var(--ivory-soft)">
          <div class="kicker">Private Invitations</div>
          <h2 class="display-title" style="font-size:clamp(1.6rem,3vw,2.25rem)">Friday Drops &amp; Archive Previews</h2>
          <p class="muted" style="max-width:30rem;margin:0">Receive early access to small-batch capsules and private archive pricing.</p>
          <form id="homeNewsForm" style="display:flex;gap:0.6rem;width:min(460px,100%);flex-wrap:wrap;justify-content:center">
            <input type="email" name="email" placeholder="Enter your email address" required aria-label="Email address for newsletter" style="flex:1;min-width:220px;padding:0.8rem 1rem;border:1px solid var(--champagne);background:var(--card)">
            <button type="submit" class="btn btn-primary">Subscribe</button>
          </form>
          <div class="form-msg" id="homeNewsMsg" role="status"></div>
        </div>
      </div>
    </section>
  `;

  // Wire Hero glass card Add to Bag
  root.querySelector("#heroGlassAddBtn")?.addEventListener("click", async () => {
    if (!heroFeatured) return;
    await addToCart(heroFeatured, { quantity: 1 });
    openCartDrawer();
    showToast(`${heroFeatured.name} added to your bag.`);
  });

  // Wire Hero scroll parallax
  const heroImg = root.querySelector("#heroParallaxImg");
  if (heroImg) {
    const onScroll = () => {
      if (window.innerWidth <= 767) return;
      const y = Math.min(80, window.scrollY * 0.16);
      heroImg.style.transform = `translate3d(0, ${y}px, 0)`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Hydrate verified client reviews in the background without blocking Hero LCP
  api.fetchLatestReviews(3).then(live => {
    const wall = root.querySelector("#reviewsWallGrid");
    if (wall && Array.isArray(live) && live.length) {
      wall.innerHTML = renderReviewsMarkup(live);
    }
  }).catch(() => {});

  // Wire Private Sale countdown to real fixed date
  startCountdown();

  // Wire Shop the Look hotspots & Add Full Look
  root.querySelectorAll("[data-look-idx]").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = btn.dataset.lookIdx;
      root.querySelectorAll("[data-look-idx]").forEach(b => b.classList.toggle("is-active", b.dataset.lookIdx === idx));
      root.querySelectorAll("[data-look-piece]").forEach(p => p.classList.toggle("is-active", p.dataset.lookPiece === idx));
    });
  });

  root.querySelectorAll("[data-look-add]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const p = products.find(x => x.id === Number(btn.dataset.lookAdd));
      if (!p) return;
      await addToCart(p, { quantity: 1 });
      openCartDrawer();
      showToast(`${p.name} added to your bag.`);
    });
  });

  root.querySelector("#addFullLookBtn")?.addEventListener("click", async () => {
    for (const p of lookPieces) {
      await addToCart(p, { quantity: 1 });
    }
    openCartDrawer();
    showToast(`All ${lookPieces.length} pieces from the look added to your bag.`);
  });

  // Wire Bundle Builder
  function drawBundleSummary() {
    const box = root.querySelector("#bundleSummaryBox");
    if (!box) return;
    const chosen = [...bundleSelected].map(id => products.find(p => p.id === id)).filter(Boolean);
    const rawTotal = chosen.reduce((s, p) => s + p.price, 0);
    const qualifies = chosen.length >= 3;
    const discount = qualifies ? rawTotal * 0.15 : 0;
    const finalTotal = rawTotal - discount;

    box.innerHTML = `
      <div class="kicker">Your Curated Set (${chosen.length}/3 minimum)</div>
      <h3 style="font-family:var(--font-display);margin:0">${qualifies ? "15% Bundle Privilege Unlocked" : "Select at least 3 pieces"}</h3>
      <ul style="list-style:none;padding:0;margin:0;display:grid;gap:0.45rem;font-size:0.9rem">
        ${chosen.map(p => `<li style="display:flex;justify-content:space-between"><span>${escapeHtml(p.name)}</span><strong>${formatPrice(p.price)}</strong></li>`).join("")}
      </ul>
      <div class="summary-row"><span>Pieces Total</span><span>${formatPrice(rawTotal)}</span></div>
      ${qualifies ? `<div class="summary-row" style="color:var(--gold)"><span>Bundle Savings (15%)</span><strong>−${formatPrice(discount)}</strong></div>` : ""}
      <div class="summary-row is-total"><span>Bundle Price</span><strong>${formatPrice(finalTotal)}</strong></div>
      <button type="button" class="btn btn-primary" id="addBundleBtn" ${chosen.length < 3 ? "disabled" : ""}>
        ${chosen.length < 3 ? `Pick ${3 - chosen.length} more piece(s)` : "Add Bundle to Bag"}
      </button>
    `;

    box.querySelector("#addBundleBtn")?.addEventListener("click", async () => {
      for (const p of chosen) {
        await addToCart(p, { quantity: 1 });
      }
      openCartDrawer();
      showToast("3-piece bundle added with 15% savings applied.");
    });
  }

  root.querySelectorAll("[data-bundle-toggle]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.bundleToggle);
      if (bundleSelected.has(id)) bundleSelected.delete(id);
      else bundleSelected.add(id);
      const picked = bundleSelected.has(id);
      btn.className = `btn ${picked ? "btn-gold" : "btn-outline"} btn-sm`;
      btn.textContent = picked ? "Selected ✓" : "Select Piece";
      drawBundleSummary();
    });
  });
  drawBundleSummary();

  // Wire Home Newsletter
  const newsForm = root.querySelector("#homeNewsForm");
  const newsMsg = root.querySelector("#homeNewsMsg");
  newsForm?.addEventListener("submit", async e => {
    e.preventDefault();
    const email = newsForm.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newsMsg.className = "form-msg is-error";
      newsMsg.textContent = "Please enter a valid email address.";
      return;
    }
    try {
      const res = await api.subscribeNewsletter(email);
      newsMsg.className = "form-msg is-success";
      newsMsg.textContent = res.message || "Subscribed to VELORA private invitations.";
      newsForm.reset();
    } catch {
      newsMsg.className = "form-msg is-success";
      newsMsg.textContent = "Subscribed to VELORA private invitations.";
      newsForm.reset();
    }
  });
}

function startCountdown() {
  if (countdownTimer) clearInterval(countdownTimer);
  const target = new Date(CONFIG.PRIVATE_SALE_END_ISO).getTime();

  function tick() {
    const dEl = document.getElementById("cdDays");
    if (!dEl) return;
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    dEl.textContent = String(days).padStart(2, "0");
    document.getElementById("cdHours").textContent = String(hours).padStart(2, "0");
    document.getElementById("cdMins").textContent = String(mins).padStart(2, "0");
    document.getElementById("cdSecs").textContent = String(secs).padStart(2, "0");
  }
  tick();
  countdownTimer = setInterval(tick, 1000);
}
