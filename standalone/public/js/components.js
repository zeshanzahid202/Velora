import { CONFIG } from "./config.js";
import { formatPrice } from "./currency.js";
import {
  store,
  addToCart,
  updateCartItemQty,
  removeCartItem,
  toggleWishlist,
  toggleCompare,
  pushRecentSearch
} from "./state.js";

export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function starsHTML(rating) {
  const full = Math.round(Number(rating || 5));
  return "★".repeat(Math.min(5, full)) + "☆".repeat(Math.max(0, 5 - full));
}

export function showToast(message, isError = false) {
  const stack = document.getElementById("toastStack");
  if (!stack) return;
  const el = document.createElement("div");
  el.className = `toast${isError ? " is-error" : ""}`;
  el.setAttribute("role", "status");
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

export function productCardHTML(p) {
  const isWished = store.wishlist.includes(p.id);
  const isCompared = store.compare.includes(p.id);
  const badgeCls = p.isPrivateSale ? "badge-sale" : (p.badge === "New" ? "badge-new" : "badge-champagne");
  const dots = (p.colors || []).slice(0, 4).map(c =>
    `<span class="color-dot" style="background-color:${escapeHtml(c.hex)}" title="${escapeHtml(c.name)}"></span>`
  ).join("");

  return `
    <article class="product-card" data-product-id="${p.id}">
      <div class="card-media">
        <a href="#/product/${p.id}" class="card-link" data-open-product="${p.id}" aria-label="View ${escapeHtml(p.name)}">
          <img class="img-primary" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.alt)}" loading="lazy" decoding="async" width="600" height="800">
          <img class="img-hover" src="${escapeHtml(p.hoverImage || p.image)}" alt="${escapeHtml(p.name)} alternate view" loading="lazy" decoding="async" width="600" height="800">
        </a>
        ${p.badge ? `<div class="card-badges"><span class="badge ${badgeCls}">${escapeHtml(p.badge)}</span></div>` : ""}
        <button type="button" class="card-wish-btn${isWished ? " is-active" : ""}" data-wish-toggle="${p.id}" aria-label="Save ${escapeHtml(p.name)} to wishlist" aria-pressed="${isWished}">
          <svg viewBox="0 0 24 24"><path d="M12 21s-7-4.5-9.2-9C1 8.5 3.3 5 6.8 5c2 0 3.7 1.1 5.2 2.8C13.5 6.1 15.2 5 17.2 5 20.7 5 23 8.5 21.2 12 19 16.5 12 21 12 21z"/></svg>
        </button>
        <div class="card-quick-actions">
          <button type="button" class="card-qv-btn" data-quick-view="${p.id}">Quick View</button>
          <button type="button" class="card-cmp-btn${isCompared ? " is-active" : ""}" data-compare-toggle="${p.id}" aria-pressed="${isCompared}">${isCompared ? "Compared" : "Compare"}</button>
        </div>
      </div>
      <div class="card-body">
        <div class="card-cat">${escapeHtml(p.categoryLabel)}</div>
        <button type="button" class="card-title" data-open-product="${p.id}">${escapeHtml(p.name)}</button>
        <div class="card-dots" aria-label="Available colours">${dots}</div>
        <div class="card-meta-row">
          <div class="card-price">
            <span data-price-usd="${p.price}">${formatPrice(p.price)}</span>
            ${p.wasPrice ? `<span class="price-was" data-price-usd="${p.wasPrice}">${formatPrice(p.wasPrice)}</span>` : ""}
          </div>
          <div class="card-stars" aria-label="Rated ${p.rating} out of 5">
            ${starsHTML(p.rating)} <span>(${p.reviewCount})</span>
          </div>
        </div>
      </div>
    </article>
  `;
}

export function skeletonGridHTML(count = 8) {
  return Array.from({ length: count }, () => `
    <div class="skeleton-card" aria-hidden="true">
      <div class="skeleton-box skeleton-img"></div>
      <div class="skeleton-box skeleton-line short"></div>
      <div class="skeleton-box skeleton-line"></div>
    </div>
  `).join("");
}

export function renderHeaderCounts() {
  const wishCountEl = document.getElementById("headerWishCount");
  const cartCountEl = document.getElementById("headerCartCount");
  if (wishCountEl) {
    wishCountEl.textContent = String(store.wishlist.length);
    wishCountEl.hidden = store.wishlist.length === 0;
  }
  if (cartCountEl) {
    cartCountEl.textContent = String(store.cart.itemCount || 0);
    cartCountEl.hidden = (store.cart.itemCount || 0) === 0;
  }
}

export function renderMiniCartDrawer() {
  const body = document.getElementById("drawerItems");
  const shipMsg = document.getElementById("drawerShipMsg");
  const shipFill = document.getElementById("drawerShipFill");
  const foot = document.getElementById("drawerFoot");
  if (!body || !foot) return;

  const cart = store.cart;
  const pct = Math.min(100, Math.round(((cart.subtotal - cart.bundleDiscount - cart.promoDiscount) / CONFIG.FREE_SHIPPING_USD) * 100));
  if (shipFill) shipFill.style.width = `${Math.max(0, pct)}%`;
  if (shipMsg) {
    shipMsg.innerHTML = cart.freeShippingRemaining <= 0 && cart.items.length > 0
      ? `You have unlocked <strong>complimentary express shipping</strong>.`
      : `Add <strong>${formatPrice(cart.items.length ? cart.freeShippingRemaining : CONFIG.FREE_SHIPPING_USD)}</strong> more for complimentary express shipping.`;
  }

  if (!cart.items.length) {
    body.innerHTML = `
      <div class="empty-state">
        <h3>Your bag is empty</h3>
        <p class="muted">Explore curated tailoring, silk dresses, fine fragrance and Swiss timepieces.</p>
        <button type="button" class="btn btn-primary btn-sm" data-nav="shop" data-close-overlays>Shop New Arrivals</button>
      </div>
    `;
    foot.innerHTML = "";
    return;
  }

  body.innerHTML = cart.items.map(it => `
    <div class="drawer-item">
      <img src="${escapeHtml(it.image)}" alt="${escapeHtml(it.alt || it.name)}">
      <div>
        <div style="display:flex;justify-content:space-between;gap:0.5rem">
          <strong style="font-family:var(--font-display);font-size:0.95rem">${escapeHtml(it.name)}</strong>
          <button type="button" class="muted" data-remove-cart-item="${it.id}" aria-label="Remove ${escapeHtml(it.name)}">✕</button>
        </div>
        <div class="muted" style="font-size:0.8rem">${escapeHtml(it.color)} · ${escapeHtml(it.size)}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.55rem">
          <div class="qty-stepper">
            <button type="button" data-qty-delta="-1" data-qty-item="${it.id}" aria-label="Decrease quantity">−</button>
            <span>${it.quantity}</span>
            <button type="button" data-qty-delta="1" data-qty-item="${it.id}" aria-label="Increase quantity">+</button>
          </div>
          <strong>${formatPrice(it.unitPrice * it.quantity)}</strong>
        </div>
      </div>
    </div>
  `).join("");

  foot.innerHTML = `
    <div class="summary-row"><span>Subtotal</span><strong>${formatPrice(cart.subtotal)}</strong></div>
    ${cart.bundleDiscount > 0 ? `<div class="summary-row"><span>Bundle Privilege (3+ pieces, 15% off)</span><strong style="color:var(--gold)">−${formatPrice(cart.bundleDiscount)}</strong></div>` : ""}
    ${cart.promoDiscount > 0 ? `<div class="summary-row"><span>Promo (${escapeHtml(cart.promoCode)})</span><strong style="color:var(--gold)">−${formatPrice(cart.promoDiscount)}</strong></div>` : ""}
    ${cart.giftWrapFee > 0 ? `<div class="summary-row"><span>Signature Gift Wrap</span><strong>${formatPrice(cart.giftWrapFee)}</strong></div>` : ""}
    <div class="summary-row"><span>Loyalty Earned</span><span>${cart.loyaltyPoints} pts</span></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.65rem;margin-top:0.25rem">
      <button type="button" class="btn btn-outline btn-sm" data-nav="cart" data-close-overlays>View Bag</button>
      <button type="button" class="btn btn-primary btn-sm" data-nav="checkout" data-close-overlays>Checkout</button>
    </div>
  `;
}

export function renderCompareTray() {
  const tray = document.getElementById("compareTray");
  if (!tray) return;
  if (!store.compare.length) {
    tray.classList.remove("is-open");
    tray.innerHTML = "";
    return;
  }
  const items = store.compare.map(id => store.products.find(p => p.id === id)).filter(Boolean);
  tray.classList.add("is-open");
  tray.innerHTML = `
    <span style="font-size:0.78rem;letter-spacing:0.1em;text-transform:uppercase">Compare (${items.length}/3): ${items.map(i => escapeHtml(i.name)).join(" · ")}</span>
    <div style="display:flex;gap:0.5rem">
      <button type="button" class="btn btn-gold btn-sm" data-nav="compare">Compare Now</button>
      <button type="button" class="btn btn-ghost btn-sm" id="clearCompareBtn">Clear</button>
    </div>
  `;
}

export function openQuickView(productId) {
  const p = store.products.find(x => x.id === Number(productId));
  if (!p) return;
  const modal = document.getElementById("quickViewModal");
  const content = document.getElementById("quickViewBody");
  if (!modal || !content) return;

  let selectedColor = p.colors[0]?.code || "ivory";
  let selectedSize = p.sizes[0] || "One Size";
  let qty = 1;

  function draw() {
    const variant = p.variants.find(v => v.color === selectedColor && v.size === selectedSize);
    const stock = variant ? variant.stock : p.totalStock;
    content.innerHTML = `
      <div class="pdp-grid" style="gap:1.5rem">
        <div class="card-media" style="border:1px solid var(--champagne)">
          <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.alt)}">
        </div>
        <div class="pdp-buybox">
          <div class="kicker">${escapeHtml(p.categoryLabel)}</div>
          <h2 style="font-family:var(--font-display);margin:0;font-size:1.6rem">${escapeHtml(p.name)}</h2>
          <div style="display:flex;align-items:center;gap:0.75rem">
            <strong style="font-size:1.15rem">${formatPrice(p.price)}</strong>
            ${p.wasPrice ? `<span class="price-was">${formatPrice(p.wasPrice)}</span>` : ""}
            <span class="card-stars">${starsHTML(p.rating)} <span>(${p.reviewCount})</span></span>
          </div>
          <p class="muted" style="margin:0;font-size:0.92rem">${escapeHtml(p.description)}</p>
          <div class="fit-box">
            <strong>${escapeHtml(p.fitConfidence)}</strong>
            <span class="muted">${escapeHtml(p.fitNote)}</span>
          </div>
          <div>
            <div style="font-size:0.75rem;letter-spacing:0.12em;text-transform:uppercase;margin-bottom:0.4rem">Colour: <strong>${escapeHtml((p.colors.find(c => c.code === selectedColor) || {}).name || selectedColor)}</strong></div>
            <div style="display:flex;gap:0.5rem">
              ${p.colors.map(c => `<button type="button" class="swatch-btn${c.code === selectedColor ? " is-active" : ""}" data-qv-color="${escapeHtml(c.code)}" aria-label="Select colour ${escapeHtml(c.name)}"><span style="background-color:${escapeHtml(c.hex)}"></span></button>`).join("")}
            </div>
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.4rem">
              <span style="font-size:0.75rem;letter-spacing:0.12em;text-transform:uppercase">Size: <strong>${escapeHtml(selectedSize)}</strong></span>
              <button type="button" style="font-size:0.76rem;text-decoration:underline;color:var(--gold)" id="qvSizeGuideBtn">Size Guide</button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.45rem">
              ${p.sizes.map(sz => {
                const v = p.variants.find(x => x.color === selectedColor && x.size === sz);
                const oos = v && v.stock === 0;
                return `<button type="button" class="size-chip${sz === selectedSize ? " is-active" : ""}${oos ? " is-oos" : ""}" data-qv-size="${escapeHtml(sz)}">${escapeHtml(sz)}</button>`;
              }).join("")}
            </div>
          </div>
          ${stock > 0 && stock <= 3 ? `<div class="low-stock-bar">Low stock: only ${stock} remaining in ${escapeHtml(selectedSize)}.</div>` : ""}
          ${stock === 0 ? `<div class="low-stock-bar">Currently out of stock in ${escapeHtml(selectedSize)} — open product page to join restock alerts.</div>` : ""}
          <div style="display:flex;gap:0.75rem;align-items:center">
            <div class="qty-stepper">
              <button type="button" id="qvQtyDec" aria-label="Decrease quantity">−</button>
              <span>${qty}</span>
              <button type="button" id="qvQtyInc" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="btn btn-primary" id="qvAddBtn" style="flex:1" ${stock === 0 ? "disabled" : ""}>
              ${stock === 0 ? "Out of Stock" : "Add to Bag"}
            </button>
          </div>
          <a href="#/product/${p.id}" data-open-product="${p.id}" data-close-qv style="font-size:0.84rem;text-decoration:underline;color:var(--gold)">View full product details &amp; reviews →</a>
        </div>
      </div>
    `;

    content.querySelectorAll("[data-qv-color]").forEach(b => b.addEventListener("click", () => { selectedColor = b.dataset.qvColor; draw(); }));
    content.querySelectorAll("[data-qv-size]").forEach(b => b.addEventListener("click", () => { selectedSize = b.dataset.qvSize; draw(); }));
    content.querySelector("#qvQtyDec")?.addEventListener("click", () => { qty = Math.max(1, qty - 1); draw(); });
    content.querySelector("#qvQtyInc")?.addEventListener("click", () => { qty = Math.min(10, qty + 1); draw(); });
    content.querySelector("#qvSizeGuideBtn")?.addEventListener("click", openSizeGuide);
    content.querySelector("#qvAddBtn")?.addEventListener("click", async () => {
      await addToCart(p, { color: selectedColor, size: selectedSize, quantity: qty });
      closeModal("quickViewModal");
      openCartDrawer();
      showToast(`${p.name} added to your bag.`);
    });
  }

  draw();
  openModal("quickViewModal");
}

export function openSizeGuide() {
  openModal("sizeGuideModal");
}

export function openFitFinder(onRecommend) {
  const modal = document.getElementById("fitFinderModal");
  const form = document.getElementById("fitFinderForm");
  const out = document.getElementById("fitFinderResult");
  if (!modal || !form || !out) return;
  out.innerHTML = "";
  form.onsubmit = e => {
    e.preventDefault();
    const height = Number(form.heightCm.value || 170);
    const weight = Number(form.weightKg.value || 65);
    const pref = form.fitPref.value;
    let size = "M";
    if (height < 164 && weight < 57) size = "XS";
    else if (height < 171 && weight < 64) size = "S";
    else if (height < 180 && weight < 76) size = "M";
    else if (height < 188 && weight < 88) size = "L";
    else size = "XL";

    const sizes = ["XS", "S", "M", "L", "XL"];
    let idx = sizes.indexOf(size);
    if (pref === "tailored" && idx > 0) idx -= 1;
    if (pref === "relaxed" && idx < sizes.length - 1) idx += 1;
    const rec = sizes[idx];
    const reason = pref === "tailored"
      ? `Based on ${height}cm / ${weight}kg and a close tailored preference, ${rec} delivers a crisp shoulder line.`
      : pref === "relaxed"
        ? `Based on ${height}cm / ${weight}kg and a relaxed layering preference, ${rec} gives room over knitwear.`
        : `Based on ${height}cm / ${weight}kg, ${rec} matches our true-to-size atelier block.`;
    out.innerHTML = `
      <div class="fit-box" style="margin-top:1rem;border-color:var(--gold)">
        <strong style="font-size:1.05rem">Recommended Size: ${rec}</strong>
        <span>${escapeHtml(reason)}</span>
      </div>
    `;
    if (typeof onRecommend === "function") onRecommend(rec);
  };
  openModal("fitFinderModal");
}

export function openGiftCardModal() {
  openModal("giftCardModal");
}

export function openModal(id) {
  const m = document.getElementById(id);
  const bd = document.getElementById("modalBackdrop");
  if (!m) return;
  m.classList.add("is-open");
  m.setAttribute("aria-hidden", "false");
  bd?.classList.add("is-open");
}

export function closeModal(id) {
  const m = document.getElementById(id);
  if (m) {
    m.classList.remove("is-open");
    m.setAttribute("aria-hidden", "true");
  }
  const anyOpen = document.querySelector(".modal.is-open, .cart-drawer.is-open, .search-overlay.is-open");
  if (!anyOpen) document.getElementById("modalBackdrop")?.classList.remove("is-open");
}

export function openCartDrawer() {
  renderMiniCartDrawer();
  document.getElementById("cartDrawer")?.classList.add("is-open");
  document.getElementById("modalBackdrop")?.classList.add("is-open");
}

export function closeCartDrawer() {
  document.getElementById("cartDrawer")?.classList.remove("is-open");
  if (!document.querySelector(".modal.is-open, .search-overlay.is-open")) {
    document.getElementById("modalBackdrop")?.classList.remove("is-open");
  }
}

export function openSearchOverlay() {
  const ov = document.getElementById("searchOverlay");
  const input = document.getElementById("searchOverlayInput");
  if (!ov) return;
  ov.classList.add("is-open");
  ov.setAttribute("aria-hidden", "false");
  renderSearchChips();
  renderSearchResults(input?.value || "");
  setTimeout(() => input?.focus(), 60);
}

export function closeSearchOverlay() {
  const ov = document.getElementById("searchOverlay");
  if (ov) {
    ov.classList.remove("is-open");
    ov.setAttribute("aria-hidden", "true");
  }
}

function renderSearchChips() {
  const tr = document.getElementById("trendingSearchChips");
  const rec = document.getElementById("recentSearchChips");
  if (tr) {
    tr.innerHTML = CONFIG.TRENDING_SEARCHES.map(t =>
      `<button type="button" class="chip" data-search-term="${escapeHtml(t)}">${escapeHtml(t)}</button>`
    ).join("");
  }
  if (rec) {
    rec.innerHTML = store.recentSearches.length
      ? store.recentSearches.map(t => `<button type="button" class="chip" data-search-term="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join("")
      : `<span class="muted" style="font-size:0.85rem">No recent searches yet.</span>`;
  }
}

export function renderSearchResults(query) {
  const wrap = document.getElementById("searchResultsGrid");
  if (!wrap) return;
  const q = String(query || "").trim().toLowerCase();
  if (!q) {
    wrap.innerHTML = store.products.slice(0, 4).map(productCardHTML).join("");
    return;
  }
  const matches = store.products.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.categoryLabel.toLowerCase().includes(q) ||
    p.subcategory.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q)
  );
  if (!matches.length) {
    wrap.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <h3>No pieces matched “${escapeHtml(query)}”</h3>
        <p class="muted">Try cashmere, silk, oud, watch, loafers, or browse all 50 pieces.</p>
        <button type="button" class="btn btn-primary btn-sm" data-nav="shop" data-close-search>Explore Full Catalogue</button>
      </div>
    `;
    return;
  }
  wrap.innerHTML = matches.slice(0, 8).map(productCardHTML).join("");
}

export function wireGlobalComponentHandlers(navigate) {
  document.addEventListener("click", async e => {
    const wishBtn = e.target.closest("[data-wish-toggle]");
    if (wishBtn) {
      e.preventDefault();
      const pid = Number(wishBtn.dataset.wishToggle);
      const saved = await toggleWishlist(pid);
      showToast(saved ? "Saved to your wishlist." : "Removed from wishlist.");
      return;
    }

    const qvBtn = e.target.closest("[data-quick-view]");
    if (qvBtn) {
      e.preventDefault();
      openQuickView(qvBtn.dataset.quickView);
      return;
    }

    const cmpBtn = e.target.closest("[data-compare-toggle]");
    if (cmpBtn) {
      e.preventDefault();
      const res = toggleCompare(cmpBtn.dataset.compareToggle);
      if (res.error) showToast(res.error, true);
      else showToast(res.added ? "Added to comparison tray." : "Removed from comparison.");
      return;
    }

    const qtyBtn = e.target.closest("[data-qty-item]");
    if (qtyBtn) {
      const id = qtyBtn.dataset.qtyItem;
      const delta = Number(qtyBtn.dataset.qtyDelta);
      const item = store.cart.items.find(x => String(x.id) === String(id));
      if (item) await updateCartItemQty(item.id, item.quantity + delta);
      return;
    }

    const remBtn = e.target.closest("[data-remove-cart-item]");
    if (remBtn) {
      await removeCartItem(remBtn.dataset.removeCartItem);
      showToast("Item removed from bag.");
      return;
    }

    const searchChip = e.target.closest("[data-search-term]");
    if (searchChip) {
      const term = searchChip.dataset.searchTerm;
      const input = document.getElementById("searchOverlayInput");
      if (input) input.value = term;
      pushRecentSearch(term);
      renderSearchChips();
      renderSearchResults(term);
      return;
    }

    if (e.target.closest("[data-close-qv]")) {
      closeModal("quickViewModal");
    }
    if (e.target.closest("[data-close-search]")) {
      closeSearchOverlay();
    }
    if (e.target.closest("[data-close-overlays]")) {
      closeCartDrawer();
      closeSearchOverlay();
      ["quickViewModal", "sizeGuideModal", "fitFinderModal", "giftCardModal"].forEach(closeModal);
    }
    if (e.target.id === "clearCompareBtn") {
      store.compare = [];
      localStorage.setItem("velora_compare", "[]");
      renderCompareTray();
      document.querySelectorAll("[data-compare-toggle]").forEach(b => {
        b.classList.remove("is-active");
        b.textContent = "Compare";
      });
    }
    if (e.target.closest("[data-open-giftcard]")) {
      openGiftCardModal();
    }
    if (e.target.closest("[data-open-sizeguide]")) {
      openSizeGuide();
    }
    if (e.target.closest("[data-open-fit]")) {
      openFitFinder();
    }
  });

  const searchInput = document.getElementById("searchOverlayInput");
  searchInput?.addEventListener("input", () => renderSearchResults(searchInput.value));
  searchInput?.addEventListener("keydown", e => {
    if (e.key === "Enter" && searchInput.value.trim()) {
      pushRecentSearch(searchInput.value.trim());
      closeSearchOverlay();
      navigate("shop", { search: searchInput.value.trim() });
    }
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      closeCartDrawer();
      closeSearchOverlay();
      ["quickViewModal", "sizeGuideModal", "fitFinderModal", "giftCardModal"].forEach(closeModal);
      document.getElementById("mobileDrawer")?.classList.remove("is-open");
    }
  });
}

// Configurable Live Activity Popups (#21)
export function startLiveActivityPopups() {
  if (!CONFIG.LIVE_ACTIVITY_ENABLED) return;
  const el = document.getElementById("liveActivityPopup");
  if (!el) return;
  const cities = ["Milan", "Paris", "London", "Lahore", "Zurich", "Dubai", "Tokyo"];
  let idx = 0;

  setInterval(() => {
    if (!store.products.length) return;
    const p = store.products[(idx * 7) % store.products.length];
    const city = cities[idx % cities.length];
    idx++;
    el.innerHTML = `
      <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}">
      <div style="font-size:0.78rem;line-height:1.35">
        <strong>Client in ${city}</strong><br>
        <span class="muted">just added ${escapeHtml(p.name)}</span>
      </div>
    `;
    el.classList.add("is-open");
    setTimeout(() => el.classList.remove("is-open"), 4200);
  }, 16000);
}
