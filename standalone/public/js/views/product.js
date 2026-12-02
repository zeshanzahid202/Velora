import { api } from "../api.js";
import { formatPrice } from "../currency.js";
import { store, addToCart, toggleWishlist, pushRecentViewed } from "../state.js";
import {
  escapeHtml,
  starsHTML,
  productCardHTML,
  openSizeGuide,
  openFitFinder,
  openCartDrawer,
  showToast
} from "../components.js";

let stickyScrollHandler = null;

export async function renderProduct(productIdOrSlug) {
  const root = document.getElementById("view-product");
  const stickyBar = document.getElementById("stickyAtbBar");
  if (!root) return;
  if (stickyScrollHandler) {
    window.removeEventListener("scroll", stickyScrollHandler);
    stickyScrollHandler = null;
  }
  stickyBar?.classList.remove("is-visible");

  root.innerHTML = `<div class="container section-block"><p class="muted">Loading piece details…</p></div>`;
  const p = await api.fetchProductDetail(productIdOrSlug || 1);
  if (!p) {
    root.innerHTML = `
      <div class="container section-block">
        <div class="empty-state">
          <h3>Piece not found</h3>
          <button type="button" class="btn btn-primary btn-sm" data-nav="shop">Return to Shop</button>
        </div>
      </div>
    `;
    return;
  }

  pushRecentViewed(p.id);

  let selectedColor = p.colors[0]?.code || "ivory";
  let selectedSize = p.sizes[0] || "One Size";
  let activeImg = p.image;
  let qty = 1;
  let reviewsList = p.reviewsList || [];

  function currentVariant() {
    return p.variants.find(v => v.color === selectedColor && v.size === selectedSize)
      || p.variants[0]
      || { sku: p.sku, stock: p.totalStock };
  }

  function injectProductSchema() {
    const el = document.getElementById("dynamicJsonLd");
    if (!el) return;
    const schema = [
      {
        "@context": "https://schema.org",
        "@type": "Product",
        name: p.name,
        sku: p.sku,
        image: p.gallery,
        description: p.description,
        brand: { "@type": "Brand", name: "VELORA" },
        offers: {
          "@type": "Offer",
          priceCurrency: "USD",
          price: p.price,
          availability: p.totalStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: p.rating,
          reviewCount: p.reviewCount
        }
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "How fast is VELORA shipping?",
            acceptedAnswer: { "@type": "Answer", text: "Orders over $150 qualify for complimentary express dispatch within 48 hours." }
          },
          {
            "@type": "Question",
            name: "What is your return policy?",
            acceptedAnswer: { "@type": "Answer", text: "Unworn pieces with tags attached can be returned within 30 days of delivery." }
          },
          {
            "@type": "Question",
            name: "Is every VELORA piece authentic?",
            acceptedAnswer: { "@type": "Answer", text: "Yes. Every piece ships directly from our atelier with traceable SKU and fabric certification." }
          }
        ]
      }
    ];
    el.textContent = JSON.stringify(schema);
  }

  function draw() {
    const v = currentVariant();
    const stock = v.stock;
    const isWished = store.wishlist.includes(p.id);
    const loyaltyPts = Math.round(p.price * qty);

    const ratingCounts = [5, 4, 3, 2, 1].map(star => ({
      star,
      count: reviewsList.filter(r => Math.round(r.rating) === star).length
    }));
    const recentItems = store.recent
      .filter(id => id !== p.id)
      .map(id => store.products.find(x => x.id === id))
      .filter(Boolean)
      .slice(0, 4);

    root.innerHTML = `
      <section class="section-block" style="padding-top:2rem">
        <div class="container">
          <nav aria-label="Breadcrumb" style="font-size:0.8rem;margin-bottom:1.5rem;color:var(--ink-muted)">
            <button type="button" data-nav="home">Home</button> /
            <button type="button" data-nav="shop" data-cat="${escapeHtml(p.category)}">${escapeHtml(p.category.toUpperCase())}</button> /
            <span>${escapeHtml(p.name)}</span>
          </nav>

          <div class="pdp-grid">
            <!-- GALLERY + VIDEO SLOT -->
            <div class="pdp-gallery">
              <div class="pdp-main-img" id="pdpMainImgWrap" title="Click or hover to inspect detail">
                <img src="${escapeHtml(activeImg)}" alt="${escapeHtml(p.alt)}" id="pdpMainImg">
              </div>
              <div class="pdp-thumbs">
                ${p.gallery.map((g, i) => `
                  <button type="button" class="pdp-thumb${g === activeImg ? " is-active" : ""}" data-pdp-thumb="${escapeHtml(g)}" aria-label="View image ${i + 1}">
                    <img src="${escapeHtml(g)}" alt="${escapeHtml(p.name)} view ${i + 1}">
                  </button>
                `).join("")}
                ${p.videoUrl ? `
                  <div class="pdp-thumb" style="width:auto;padding:0.4rem">
                    <video src="${escapeHtml(p.videoUrl)}" controls muted playsinline style="height:82px"></video>
                  </div>
                ` : ""}
              </div>
            </div>

            <!-- BUY BOX -->
            <div class="pdp-buybox">
              <div class="kicker">${escapeHtml(p.categoryLabel)} · SKU ${escapeHtml(v.sku)}</div>
              <h1>${escapeHtml(p.name)}</h1>

              <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap">
                <span class="card-stars">${starsHTML(p.rating)} <span>(${p.reviewCount} reviews)</span></span>
                ${p.badge ? `<span class="badge ${p.isPrivateSale ? "badge-sale" : "badge-gold"}">${escapeHtml(p.badge)}</span>` : ""}
              </div>

              <!-- Trust block before price (#55) -->
              <div class="trust-strip" aria-label="VELORA assurances">
                <div class="trust-item">
                  <svg viewBox="0 0 24 24"><path d="M12 2l7 4v6c0 5-3.5 9-7 10-3.5-1-7-5-7-10V6l7-4z"/></svg>
                  <span><strong>Secure Checkout</strong><br><span class="muted">Protected order flow</span></span>
                </div>
                <div class="trust-item">
                  <svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5"/></svg>
                  <span><strong>Easy 30-Day Returns</strong><br><span class="muted">Unworn with tags</span></span>
                </div>
                <div class="trust-item">
                  <svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>
                  <span><strong>Authenticity Guaranteed</strong><br><span class="muted">Direct atelier provenance</span></span>
                </div>
              </div>

              <div style="display:flex;align-items:baseline;gap:0.75rem">
                <strong style="font-size:1.55rem">${formatPrice(p.price)}</strong>
                ${p.wasPrice ? `<span class="price-was" style="font-size:1rem">${formatPrice(p.wasPrice)}</span>` : ""}
                <span class="muted" style="font-size:0.84rem">Earn ${loyaltyPts} loyalty points (#40)</span>
              </div>

              <p style="margin:0;color:var(--ink-muted)">${escapeHtml(p.description)}</p>

              <!-- Fit confidence + Fit Finder (#28, #29) -->
              <div class="fit-box">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap">
                  <strong>${escapeHtml(p.fitConfidence)}</strong>
                  <button type="button" id="pdpFitFinderBtn" style="font-size:0.76rem;text-decoration:underline;color:var(--gold)">Open Fit Finder</button>
                </div>
                <span class="muted">${escapeHtml(p.fitNote)}</span>
              </div>

              <!-- Colour Swatches (#26) -->
              <div>
                <div style="font-size:0.76rem;letter-spacing:0.12em;text-transform:uppercase;margin-bottom:0.45rem">
                  Colour: <strong>${escapeHtml((p.colors.find(c => c.code === selectedColor) || {}).name || selectedColor)}</strong>
                </div>
                <div style="display:flex;gap:0.55rem;flex-wrap:wrap">
                  ${p.colors.map(c => `
                    <button type="button" class="swatch-btn${c.code === selectedColor ? " is-active" : ""}" data-pdp-color="${escapeHtml(c.code)}" aria-label="Select colour ${escapeHtml(c.name)}">
                      <span style="background-color:${escapeHtml(c.hex)}"></span>
                    </button>
                  `).join("")}
                </div>
              </div>

              <!-- Size Chips + Size Guide (#26, #27) -->
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.45rem">
                  <span style="font-size:0.76rem;letter-spacing:0.12em;text-transform:uppercase">Size: <strong>${escapeHtml(selectedSize)}</strong></span>
                  <button type="button" id="pdpSizeGuideBtn" style="font-size:0.78rem;text-decoration:underline;color:var(--gold)">Size Guide &amp; International Conversion</button>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:0.45rem">
                  ${p.sizes.map(sz => {
                    const sv = p.variants.find(x => x.color === selectedColor && x.size === sz);
                    const oos = sv && sv.stock === 0;
                    return `<button type="button" class="size-chip${sz === selectedSize ? " is-active" : ""}${oos ? " is-oos" : ""}" data-pdp-size="${escapeHtml(sz)}">${escapeHtml(sz)}</button>`;
                  }).join("")}
                </div>
              </div>

              <!-- Real Stock Urgency (#30) or Back-in-Stock Notify Me (#34) -->
              ${stock > 0 && stock <= 3 ? `
                <div class="low-stock-bar">Only <strong>${stock}</strong> left in ${escapeHtml(selectedSize)} (${escapeHtml(selectedColor)}) — real atelier stock.</div>
              ` : ""}

              ${stock === 0 ? `
                <div class="summary-box" style="background-color:var(--blush-soft);border-color:var(--gold)">
                  <strong>Size ${escapeHtml(selectedSize)} is currently sold out</strong>
                  <p class="muted" style="margin:0;font-size:0.86rem">Leave your email to be notified the moment our atelier restocks this variant.</p>
                  <form id="backInStockForm" style="display:flex;gap:0.5rem;flex-wrap:wrap">
                    <input type="email" name="email" required placeholder="Your email address" aria-label="Restock notification email" style="flex:1;min-width:190px;padding:0.65rem 0.85rem;border:1px solid var(--champagne);background:var(--card)">
                    <button type="submit" class="btn btn-primary btn-sm">Notify Me</button>
                  </form>
                  <div class="form-msg" id="notifyMsg"></div>
                </div>
              ` : `
                <div style="display:flex;gap:0.75rem;align-items:center;flex-wrap:wrap" id="pdpPrimaryAtbWrap">
                  <div class="qty-stepper">
                    <button type="button" id="pdpQtyDec" aria-label="Decrease quantity">−</button>
                    <span>${qty}</span>
                    <button type="button" id="pdpQtyInc" aria-label="Increase quantity">+</button>
                  </div>
                  <button type="button" class="btn btn-primary" id="pdpAddBtn" style="flex:1">Add to Bag — ${formatPrice(p.price * qty)}</button>
                  <button type="button" class="btn btn-outline" id="pdpWishBtn" aria-pressed="${isWished}">
                    ${isWished ? "Saved ♥" : "Save ♡"}
                  </button>
                </div>
              `}

              <!-- Details & Product FAQ Accordion (#33) -->
              <div style="margin-top:0.75rem;border-top:1px solid var(--champagne)">
                <div class="accordion-item is-open">
                  <button type="button" class="accordion-trigger" data-acc-btn>Materials, Craft &amp; Care <span>−</span></button>
                  <div class="accordion-panel">${escapeHtml(p.details)}</div>
                </div>
                <div class="accordion-item">
                  <button type="button" class="accordion-trigger" data-acc-btn>Shipping &amp; Delivery <span>+</span></button>
                  <div class="accordion-panel">Orders over ${formatPrice(150)} ship complimentary via express courier. Dispatched within 48 hours in protective packaging.</div>
                </div>
                <div class="accordion-item">
                  <button type="button" class="accordion-trigger" data-acc-btn>Returns &amp; Authenticity <span>+</span></button>
                  <div class="accordion-panel">30-day complimentary returns on unworn pieces with original seals. Every garment and timepiece carries direct atelier provenance.</div>
                </div>
              </div>
            </div>
          </div>

          <!-- REVIEWS SECTION (#32) -->
          <div style="margin-top:4rem;padding-top:3rem;border-top:1px solid var(--champagne)">
            <div class="section-head">
              <div>
                <div class="kicker">Client Feedback</div>
                <h2>Reviews (${reviewsList.length || p.reviewCount})</h2>
              </div>
              <div>
                <strong style="font-size:1.4rem">${p.rating} / 5</strong> <span class="card-stars">${starsHTML(p.rating)}</span>
              </div>
            </div>

            <div class="account-grid">
              <div class="summary-box">
                <h3 style="font-family:var(--font-display);margin:0">Rating Breakdown</h3>
                ${ratingCounts.map(rc => `
                  <div style="display:grid;grid-template-columns:55px 1fr 30px;gap:0.65rem;align-items:center;font-size:0.85rem">
                    <span>${rc.star} ★</span>
                    <div style="height:6px;background:var(--ivory-soft)"><div style="height:100%;background:var(--gold);width:${reviewsList.length ? Math.round((rc.count / reviewsList.length) * 100) : 0}%"></div></div>
                    <span>${rc.count}</span>
                  </div>
                `).join("")}

                <hr style="border:0;border-top:1px solid var(--champagne);margin-block:0.5rem">
                <h4 style="font-family:var(--font-display);margin:0">Write a Review</h4>
                <form id="pdpReviewForm" style="display:grid;gap:0.7rem">
                  <div class="field"><label for="revName">Your Name</label><input id="revName" name="authorName" required placeholder="e.g. Nadia K."></div>
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.6rem">
                    <div class="field">
                      <label for="revRating">Rating</label>
                      <select id="revRating" name="rating">
                        <option value="5">5 Stars</option>
                        <option value="4">4 Stars</option>
                        <option value="3">3 Stars</option>
                        <option value="2">2 Stars</option>
                        <option value="1">1 Star</option>
                      </select>
                    </div>
                    <div class="field">
                      <label for="revFit">Fit Verdict</label>
                      <select id="revFit" name="fitRating">
                        <option value="True to size">True to size</option>
                        <option value="Runs slightly small">Runs slightly small</option>
                        <option value="Relaxed fit">Relaxed fit</option>
                      </select>
                    </div>
                  </div>
                  <div class="field"><label for="revTitle">Headline</label><input id="revTitle" name="title" required placeholder="Summary of your experience"></div>
                  <div class="field"><label for="revBody">Review</label><textarea id="revBody" name="body" rows="3" required placeholder="Share notes on fabric, drape and sizing"></textarea></div>
                  <button type="submit" class="btn btn-primary btn-sm">Submit Review</button>
                  <div class="form-msg" id="revMsg"></div>
                </form>
              </div>

              <div style="display:grid;gap:1rem;align-content:start">
                ${reviewsList.length ? reviewsList.map(r => `
                  <article class="review-card">
                    <div style="display:flex;justify-content:space-between;align-items:center">
                      <span class="card-stars">${starsHTML(r.rating)}</span>
                      <span class="muted" style="font-size:0.75rem">Fit: ${escapeHtml(r.fit_rating || "True to size")}</span>
                    </div>
                    <h4 style="font-family:var(--font-display);margin:0">${escapeHtml(r.title)}</h4>
                    <p class="muted" style="margin:0;font-size:0.9rem">${escapeHtml(r.body)}</p>
                    <div style="font-size:0.78rem"><strong>${escapeHtml(r.author_name)}</strong> · Verified Buyer</div>
                  </article>
                `).join("") : `<p class="muted">Be the first client to add a detailed review for this piece.</p>`}
              </div>
            </div>
          </div>

          <!-- COMPLETE THE LOOK / RELATED (#36) -->
          ${p.related?.length ? `
            <div style="margin-top:4rem">
              <div class="section-head">
                <div><div class="kicker">Curated Pairings</div><h2>Complete the Look</h2></div>
              </div>
              <div class="product-grid">${p.related.map(productCardHTML).join("")}</div>
            </div>
          ` : ""}

          <!-- RECENTLY VIEWED (#35) -->
          ${recentItems.length ? `
            <div style="margin-top:4rem">
              <div class="section-head">
                <div><div class="kicker">Your History</div><h2>Recently Viewed</h2></div>
              </div>
              <div class="product-grid">${recentItems.map(productCardHTML).join("")}</div>
            </div>
          ` : ""}
        </div>
      </section>
    `;

    // Wire Image Zoom (#25)
    const imgWrap = root.querySelector("#pdpMainImgWrap");
    const mainImg = root.querySelector("#pdpMainImg");
    imgWrap?.addEventListener("mousemove", e => {
      if (!imgWrap.classList.contains("is-zoomed")) return;
      const r = imgWrap.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      mainImg.style.transformOrigin = `${x}% ${y}%`;
    });
    imgWrap?.addEventListener("click", () => imgWrap.classList.toggle("is-zoomed"));

    root.querySelectorAll("[data-pdp-thumb]").forEach(b => {
      b.addEventListener("click", () => {
        activeImg = b.dataset.pdpThumb;
        draw();
      });
    });

    root.querySelectorAll("[data-pdp-color]").forEach(b => {
      b.addEventListener("click", () => {
        selectedColor = b.dataset.pdpColor;
        draw();
      });
    });

    root.querySelectorAll("[data-pdp-size]").forEach(b => {
      b.addEventListener("click", () => {
        selectedSize = b.dataset.pdpSize;
        draw();
      });
    });

    root.querySelector("#pdpSizeGuideBtn")?.addEventListener("click", openSizeGuide);
    root.querySelector("#pdpFitFinderBtn")?.addEventListener("click", () => {
      openFitFinder(rec => {
        if (p.sizes.includes(rec)) {
          selectedSize = rec;
          draw();
        }
      });
    });

    root.querySelector("#pdpQtyDec")?.addEventListener("click", () => { qty = Math.max(1, qty - 1); draw(); });
    root.querySelector("#pdpQtyInc")?.addEventListener("click", () => { qty = Math.min(10, qty + 1); draw(); });

    root.querySelector("#pdpAddBtn")?.addEventListener("click", async () => {
      await addToCart(p, { color: selectedColor, size: selectedSize, quantity: qty });
      openCartDrawer();
      showToast(`${p.name} added to your bag.`);
    });

    root.querySelector("#pdpWishBtn")?.addEventListener("click", async () => {
      const saved = await toggleWishlist(p.id);
      showToast(saved ? "Saved to your wishlist." : "Removed from wishlist.");
      draw();
    });

    // Back in stock form
    const notifyForm = root.querySelector("#backInStockForm");
    notifyForm?.addEventListener("submit", async e => {
      e.preventDefault();
      const msgEl = root.querySelector("#notifyMsg");
      const email = notifyForm.email.value.trim();
      try {
        const res = await api.notifyBackInStock({
          productId: p.id,
          variantSku: v.sku,
          color: selectedColor,
          size: selectedSize,
          email
        });
        msgEl.className = "form-msg is-success";
        msgEl.textContent = res.message;
        notifyForm.reset();
      } catch (err) {
        msgEl.className = "form-msg is-error";
        msgEl.textContent = err.message || "Could not save alert.";
      }
    });

    // Accordion
    root.querySelectorAll("[data-acc-btn]").forEach(btn => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".accordion-item");
        const open = item.classList.toggle("is-open");
        btn.querySelector("span").textContent = open ? "−" : "+";
      });
    });

    // Write Review form
    const revForm = root.querySelector("#pdpReviewForm");
    revForm?.addEventListener("submit", async e => {
      e.preventDefault();
      const revMsg = root.querySelector("#revMsg");
      const payload = {
        authorName: revForm.authorName.value.trim(),
        rating: Number(revForm.rating.value),
        fitRating: revForm.fitRating.value,
        qualityRating: 5,
        title: revForm.title.value.trim(),
        body: revForm.body.value.trim()
      };
      if (payload.body.length < 8) {
        revMsg.className = "form-msg is-error";
        revMsg.textContent = "Please write at least 8 characters in your review.";
        return;
      }
      try {
        const res = await api.postReview(p.id, payload);
        reviewsList = [res.review, ...reviewsList];
        showToast("Thank you — your review has been published.");
        draw();
      } catch (err) {
        reviewsList = [{ ...payload, id: Date.now(), fit_rating: payload.fitRating, author_name: payload.authorName }, ...reviewsList];
        showToast("Review saved.");
        draw();
      }
    });

    // Sticky Add-to-Bag bar (#31)
    if (stickyBar) {
      stickyBar.innerHTML = `
        <div>
          <strong style="font-family:var(--font-display)">${escapeHtml(p.name)}</strong>
          <span class="muted" style="margin-left:0.6rem">${escapeHtml(selectedSize)} · ${formatPrice(p.price)}</span>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="stickyAtbBtn" ${stock === 0 ? "disabled" : ""}>
          ${stock === 0 ? "Sold Out" : "Add to Bag"}
        </button>
      `;
      stickyBar.querySelector("#stickyAtbBtn")?.addEventListener("click", async () => {
        await addToCart(p, { color: selectedColor, size: selectedSize, quantity: 1 });
        openCartDrawer();
        showToast(`${p.name} added to your bag.`);
      });

      stickyScrollHandler = () => {
        const activePanel = document.getElementById("view-product")?.classList.contains("is-active");
        if (!activePanel) {
          stickyBar.classList.remove("is-visible");
          return;
        }
        stickyBar.classList.toggle("is-visible", window.scrollY > 420);
      };
      window.addEventListener("scroll", stickyScrollHandler, { passive: true });
    }
  }

  injectProductSchema();
  draw();
}
