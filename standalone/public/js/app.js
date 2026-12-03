import { CONFIG } from "./config.js";
import { api } from "./api.js";
import { setCurrency, getCurrency, formatPrice } from "./currency.js";
import { store, hydrateInitialState, subscribeState, saveGiftCardOrder } from "./state.js";
import {
  escapeHtml,
  renderHeaderCounts,
  renderMiniCartDrawer,
  renderCompareTray,
  openCartDrawer,
  closeCartDrawer,
  openSearchOverlay,
  closeSearchOverlay,
  closeModal,
  wireGlobalComponentHandlers,
  startLiveActivityPopups,
  showToast
} from "./components.js";
import { renderHome } from "./views/home.js";
import { renderShop } from "./views/shop.js";
import { renderProduct } from "./views/product.js";
import { renderCart, renderCheckout, resetConfirmedOrder } from "./views/cartCheckout.js";
import {
  renderWishlist,
  renderCompare,
  renderLookbook,
  renderAtelier,
  renderHelp,
  renderAccount
} from "./views/secondary.js";

const VIEW_META = {
  home: { title: "VELORA — Luxury Fashion, Fragrance & Fine Timepieces", desc: "Architectural tailoring, mulberry silk, Grasse extraits and Swiss dress watches — fitted with certainty before you pay." },
  shop: { title: "Shop Collection — VELORA", desc: "Explore 50 curated luxury pieces across Women, Men, Perfume, Watches, Shoes, Bags and Jewelry." },
  product: { title: "Piece Details — VELORA", desc: "Inspect fabric provenance, real variant stock, fit verdicts and verified reviews." },
  cart: { title: "Shopping Bag — VELORA", desc: "Review your selected pieces, apply promo privileges, and unlock complimentary express shipping over $150." },
  checkout: { title: "Checkout — VELORA", desc: "Three-step checkout with transparent totals and demo order confirmation." },
  wishlist: { title: "Wishlist — VELORA", desc: "Your saved VELORA pieces ready to move to bag." },
  compare: { title: "Compare Pieces — VELORA", desc: "Compare up to 3 pieces side by side on price, sizing, stock and fit confidence." },
  lookbook: { title: "AW26 Lookbook — VELORA", desc: "Autumn / Winter 2026 editorial photography and curated wardrobe pairings." },
  atelier: { title: "The Atelier — VELORA", desc: "Discover VELORA's small-batch craftsmanship, traceable materials and honest inventory." },
  help: { title: "Client Care & Order Tracking — VELORA", desc: "Track your order, inspect size guides, request a styling appointment or purchase a gift card." },
  account: { title: "Account — VELORA", desc: "Sign in or register to view order history, saved addresses and loyalty points." }
};

let currentView = "home";
let currentParams = {};

if ("scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

function forceScrollTop() {
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  document.getElementById("siteHeader")?.classList.toggle("is-scrolled", window.scrollY > 18);
}

function observeReveals() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    els.forEach(el => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  els.forEach(el => io.observe(el));
}

export async function navigate(viewName, params = {}, updateHash = true) {
  const valid = Object.keys(VIEW_META).includes(viewName) ? viewName : "home";
  currentView = valid;
  currentParams = params;

  if (valid !== "checkout") resetConfirmedOrder();

  document.querySelectorAll(".view-panel").forEach(v => {
    v.classList.toggle("is-active", v.id === `view-${valid}`);
  });

  document.querySelectorAll("[data-nav]").forEach(el => {
    el.classList.toggle("is-active", el.dataset.nav === valid && !el.dataset.cat);
  });

  const meta = VIEW_META[valid];
  document.title = meta.title;
  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) descMeta.setAttribute("content", meta.desc);

  if (updateHash) {
    const hash = valid === "product" && params.id
      ? `#/product/${params.id}`
      : `#/${valid}${params.cat && params.cat !== "all" ? `?cat=${encodeURIComponent(params.cat)}` : ""}`;
    if (window.location.hash !== hash) history.pushState(null, "", hash);
  }

  document.getElementById("mobileDrawer")?.classList.remove("is-open");
  document.getElementById("stickyAtbBar")?.classList.remove("is-visible");
  closeCartDrawer();
  closeSearchOverlay();
  ["quickViewModal", "sizeGuideModal", "fitFinderModal", "giftCardModal"].forEach(closeModal);

  if (document.activeElement && document.activeElement !== document.body && typeof document.activeElement.blur === "function") {
    document.activeElement.blur();
  }

  // Always reset scroll immediately so every opened view starts at the top
  forceScrollTop();

  if (valid === "home") await renderHome(navigate);
  else if (valid === "shop") await renderShop(params);
  else if (valid === "product") await renderProduct(params.id || 1);
  else if (valid === "cart") renderCart();
  else if (valid === "checkout") renderCheckout(navigate);
  else if (valid === "wishlist") renderWishlist();
  else if (valid === "compare") renderCompare();
  else if (valid === "lookbook") renderLookbook();
  else if (valid === "atelier") renderAtelier();
  else if (valid === "help") renderHelp(params);
  else if (valid === "account") await renderAccount();

  forceScrollTop();
  requestAnimationFrame(forceScrollTop);
  observeReveals();
}

function parseRouteFromLocation() {
  const rawHash = window.location.hash.replace(/^#\/?/, "");
  const cleanPath = rawHash || window.location.pathname.replace(/^\/+/, "");
  if (!cleanPath || cleanPath === "index.html") return { view: "home", params: {} };
  const [pathPart, qs] = cleanPath.split("?");
  const parts = pathPart.split("/").filter(Boolean);
  const view = parts[0] || "home";
  const params = {};
  if (qs) {
    const sp = new URLSearchParams(qs);
    for (const [k, v] of sp.entries()) params[k] = v;
  }
  if (view === "product" && parts[1]) params.id = parts[1];
  return { view, params };
}

function populateMegaMenusAndFooter() {
  ["women", "men"].forEach(key => {
    const el = document.getElementById(`megaMenu-${key}`);
    const data = CONFIG.MEGA_CATEGORIES[key];
    if (!el || !data) return;
    el.innerHTML = `
      <div class="container mega-grid">
        ${data.columns.map(col => `
          <div class="mega-col">
            <h4>${escapeHtml(col.heading)}</h4>
            <ul>
              ${col.items.map(item => {
                if (item === "New Arrivals") return `<li><button type="button" data-nav="shop" data-cat="${key}" data-sort="newest">${item}</button></li>`;
                if (item === "Bestsellers") return `<li><button type="button" data-nav="shop" data-cat="${key}" data-sort="featured">${item}</button></li>`;
                if (item === "Private Sale") return `<li><button type="button" data-nav="shop" data-cat="${key}" data-sale="true">${item}</button></li>`;
                if (["Bags", "Shoes", "Jewelry", "Watches"].includes(item)) return `<li><button type="button" data-nav="shop" data-cat="${item.toLowerCase()}">${item}</button></li>`;
                return `<li><button type="button" data-nav="shop" data-cat="${key}" data-sub="${escapeHtml(item)}">${escapeHtml(item)}</button></li>`;
              }).join("")}
            </ul>
          </div>
        `).join("")}
        <div class="mega-feature">
          <img src="${data.featureImg}" alt="${escapeHtml(data.featureCaption)}" loading="lazy">
          <span>${escapeHtml(data.featureCaption)}</span>
          <button type="button" class="btn btn-outline btn-sm" data-nav="shop" data-cat="${key}">Shop All ${data.title}</button>
        </div>
      </div>
    `;
  });

  const footerCats = document.getElementById("footerCategoryGrid");
  if (footerCats) {
    footerCats.innerHTML = CONFIG.FOOTER_SUBCATEGORIES.map(c => `
      <div class="footer-cat-group">
        <h4><button type="button" data-nav="shop" data-cat="${c.slug}">${escapeHtml(c.name)}</button></h4>
        <ul>
          ${c.subs.map(s => `<li><button type="button" data-nav="shop" data-cat="${c.slug}" data-sub="${escapeHtml(s)}">${escapeHtml(s)}</button></li>`).join("")}
        </ul>
      </div>
    `).join("");
  }
}

function wireShellInteractions() {
  // Sticky header glassmorphism on scroll
  const header = document.getElementById("siteHeader");
  window.addEventListener("scroll", () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 18);
  }, { passive: true });

  // Global navigation clicks
  document.addEventListener("click", e => {
    const prodTrigger = e.target.closest("[data-open-product]");
    if (prodTrigger) {
      e.preventDefault();
      closeSearchOverlay();
      closeModal("quickViewModal");
      navigate("product", { id: prodTrigger.dataset.openProduct });
      return;
    }

    const navTrigger = e.target.closest("[data-nav]");
    if (navTrigger) {
      e.preventDefault();
      const targetView = navTrigger.dataset.nav;
      const params = {};
      if (navTrigger.dataset.cat) params.cat = navTrigger.dataset.cat;
      if (navTrigger.dataset.sub) params.subcategory = navTrigger.dataset.sub;
      if (navTrigger.dataset.sort) params.sort = navTrigger.dataset.sort;
      if (navTrigger.dataset.sale) params.sale = true;
      navigate(targetView, params);
    }
  });

  // Currency switchers (#6)
  document.querySelectorAll("#currencySelect, #mobileCurrencySelect").forEach(sel => {
    sel.value = getCurrency();
    sel.addEventListener("change", () => {
      setCurrency(sel.value);
      renderMiniCartDrawer();
      navigate(currentView, currentParams, false);
      showToast(`Currency updated to ${sel.value}.`);
    });
  });

  // Header buttons
  document.getElementById("openSearchBtn")?.addEventListener("click", openSearchOverlay);
  document.getElementById("closeSearchBtn")?.addEventListener("click", closeSearchOverlay);
  document.getElementById("openCartBtn")?.addEventListener("click", openCartDrawer);
  document.getElementById("closeCartBtn")?.addEventListener("click", closeCartDrawer);
  document.getElementById("modalBackdrop")?.addEventListener("click", () => {
    closeCartDrawer();
    ["quickViewModal", "sizeGuideModal", "fitFinderModal", "giftCardModal"].forEach(closeModal);
  });

  // Mobile drawer
  const mobileDrawer = document.getElementById("mobileDrawer");
  document.getElementById("openMenuBtn")?.addEventListener("click", () => mobileDrawer?.classList.add("is-open"));
  document.getElementById("closeMenuBtn")?.addEventListener("click", () => mobileDrawer?.classList.remove("is-open"));

  // Footer newsletter
  const fNews = document.getElementById("footerNewsForm");
  const fMsg = document.getElementById("footerNewsMsg");
  fNews?.addEventListener("submit", async e => {
    e.preventDefault();
    const email = fNews.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fMsg.className = "form-msg is-error";
      fMsg.textContent = "Please enter a valid email address.";
      return;
    }
    try {
      const res = await api.subscribeNewsletter(email);
      fMsg.className = "form-msg is-success";
      fMsg.textContent = res.message;
      fNews.reset();
    } catch {
      fMsg.className = "form-msg is-success";
      fMsg.textContent = "Subscribed to VELORA releases.";
      fNews.reset();
    }
  });

  // Gift card purchase UI (#51)
  const gcForm = document.getElementById("giftCardForm");
  const gcMsg = document.getElementById("giftCardMsg");
  gcForm?.addEventListener("submit", e => {
    e.preventDefault();
    const amt = Number(gcForm.amount.value);
    const recipient = gcForm.recipientEmail.value.trim();
    const name = gcForm.recipientName.value.trim();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
      gcMsg.className = "form-msg is-error";
      gcMsg.textContent = "Please enter a recipient name and valid email address.";
      return;
    }
    const code = `VLR-GC-${Math.floor(100000 + Math.random() * 900000)}`;
    saveGiftCardOrder({ code, amountUsd: amt, recipientName: name, recipientEmail: recipient, mode: "DEMO" });
    gcMsg.className = "form-msg is-success";
    gcMsg.textContent = `Demo Gift Card (${formatPrice(amt)}) generated for ${name}: ${code}`;
    gcForm.reset();
  });

  // Footer mobile accordions & Back-to-top
  document.querySelectorAll(".footer-col-toggle").forEach(btn => {
    btn.addEventListener("click", () => {
      if (window.innerWidth > 767) return;
      const col = btn.closest(".footer-col");
      if (!col) return;
      const isOpen = col.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });
  });

  document.querySelectorAll("[data-scroll-top]").forEach(btn => {
    btn.addEventListener("click", () => window.scrollTo({ top: 0, left: 0, behavior: "smooth" }));
  });

  const handleRouteSync = () => {
    const r = parseRouteFromLocation();
    navigate(r.view, r.params, false);
  };
  window.addEventListener("popstate", handleRouteSync);
  window.addEventListener("hashchange", handleRouteSync);
}

async function boot() {
  populateMegaMenusAndFooter();
  wireShellInteractions();
  wireGlobalComponentHandlers(navigate);

  subscribeState(() => {
    renderHeaderCounts();
    renderMiniCartDrawer();
    renderCompareTray();
  });

  await hydrateInitialState();
  const initial = parseRouteFromLocation();
  await navigate(initial.view, initial.params, false);
  startLiveActivityPopups();
}

boot();
