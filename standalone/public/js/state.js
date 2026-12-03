import { CONFIG } from "./config.js";
import { api } from "./api.js";

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

export const store = {
  products: [],
  cart: readJson("velora_cart", {
    items: [],
    promoCode: null,
    giftWrap: false,
    itemCount: 0,
    subtotal: 0,
    bundleApplied: false,
    bundleDiscount: 0,
    promoDiscount: 0,
    giftWrapFee: 0,
    shippingFee: 0,
    freeShippingThreshold: CONFIG.FREE_SHIPPING_USD,
    freeShippingRemaining: CONFIG.FREE_SHIPPING_USD,
    total: 0,
    loyaltyPoints: 0
  }),
  wishlist: readJson("velora_wishlist", []),
  compare: readJson("velora_compare", []),
  recent: readJson("velora_recent", []),
  recentSearches: readJson("velora_recent_searches", []),
  localOrders: readJson("velora_orders_local", []),
  giftCards: readJson("velora_gift_cards", []),
  appointments: readJson("velora_appointments", []),
  user: readJson("velora_user", null),
  subscribers: new Set()
};

function recomputeLocalCart() {
  const items = store.cart.items || [];
  const itemCount = items.reduce((s, it) => s + it.quantity, 0);
  const subtotal = Number(items.reduce((s, it) => s + it.unitPrice * it.quantity, 0).toFixed(2));
  const bundleApplied = itemCount >= CONFIG.BUNDLE_MIN_ITEMS;
  const bundleDiscount = bundleApplied ? Number((subtotal * CONFIG.BUNDLE_DISCOUNT_RATE).toFixed(2)) : 0;

  let promoDiscount = 0;
  if (!bundleApplied && store.cart.promoCode && CONFIG.PROMO_CODES[store.cart.promoCode]) {
    promoDiscount = Number((subtotal * (CONFIG.PROMO_CODES[store.cart.promoCode].discountPercent / 100)).toFixed(2));
  }
  const afterDiscount = Math.max(0, Number((subtotal - bundleDiscount - promoDiscount).toFixed(2)));
  const giftWrap = Boolean(store.cart.giftWrap) && items.length > 0;
  const giftWrapFee = giftWrap ? CONFIG.GIFT_WRAP_USD : 0;
  const shippingFee = !items.length || afterDiscount >= CONFIG.FREE_SHIPPING_USD ? 0 : CONFIG.STANDARD_SHIPPING_USD;
  const total = Number((afterDiscount + giftWrapFee + shippingFee).toFixed(2));

  store.cart = {
    ...store.cart,
    items,
    itemCount,
    subtotal,
    bundleApplied,
    bundleDiscount,
    promoDiscount,
    giftWrap,
    giftWrapFee,
    shippingFee,
    freeShippingThreshold: CONFIG.FREE_SHIPPING_USD,
    freeShippingRemaining: Math.max(0, Number((CONFIG.FREE_SHIPPING_USD - afterDiscount).toFixed(2))),
    total,
    loyaltyPoints: Math.round(total)
  };
  writeJson("velora_cart", store.cart);
}

const listeners = new Set();
export function subscribeState(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export function notifyState() {
  listeners.forEach(fn => fn(store));
}

export async function hydrateInitialState() {
  const [productsRes, cartRes, wishRes] = await Promise.allSettled([
    api.loadAllProductsFallback(),
    api.getCart(),
    api.getWishlist()
  ]);

  if (productsRes.status === "fulfilled") {
    store.products = productsRes.value || [];
  }

  // If server cart has items, prefer server; if server empty but localStorage has items, sync them up
  if (cartRes.status === "fulfilled" && cartRes.value?.cart) {
    const res = cartRes.value;
    if (res.cart.items.length > 0) {
      store.cart = res.cart;
      writeJson("velora_cart", store.cart);
    } else if (store.cart.items.length > 0) {
      try {
        for (const it of store.cart.items) {
          await api.addCartItem({ productId: it.productId, color: it.color, size: it.size, quantity: it.quantity });
        }
        if (store.cart.promoCode) await api.setCartPromo(store.cart.promoCode).catch(() => {});
        if (store.cart.giftWrap) await api.setCartGiftWrap(true).catch(() => {});
        const synced = await api.getCart();
        if (synced.cart) {
          store.cart = synced.cart;
          writeJson("velora_cart", store.cart);
        }
      } catch {
        recomputeLocalCart();
      }
    }
  } else {
    recomputeLocalCart();
  }

  if (wishRes.status === "fulfilled" && wishRes.value?.items?.length) {
    store.wishlist = wishRes.value.items.map(i => i.productId);
    writeJson("velora_wishlist", store.wishlist);
  }
  notifyState();
}

export async function addToCart(product, { color, size, quantity = 1 } = {}) {
  const chosenColor = color || product.colors[0]?.code || "ivory";
  const chosenSize = size || product.sizes[0] || "One Size";
  const qty = Math.max(1, parseInt(quantity, 10) || 1);

  try {
    const res = await api.addCartItem({ productId: product.id, color: chosenColor, size: chosenSize, quantity: qty });
    store.cart = res.cart;
    writeJson("velora_cart", store.cart);
  } catch {
    const existing = store.cart.items.find(
      it => it.productId === product.id && it.color === chosenColor && it.size === chosenSize
    );
    if (existing) {
      existing.quantity += qty;
      existing.lineTotal = Number((existing.unitPrice * existing.quantity).toFixed(2));
    } else {
      store.cart.items.push({
        id: Date.now() + Math.random(),
        productId: product.id,
        variantSku: product.sku,
        name: product.name,
        slug: product.slug,
        category: product.category,
        categoryLabel: product.categoryLabel,
        image: product.image,
        alt: product.alt,
        color: chosenColor,
        size: chosenSize,
        quantity: qty,
        unitPrice: product.price,
        lineTotal: Number((product.price * qty).toFixed(2))
      });
    }
    recomputeLocalCart();
  }
  notifyState();
}

export async function updateCartItemQty(itemId, quantity) {
  try {
    const res = await api.updateCartItem(itemId, quantity);
    store.cart = res.cart;
    writeJson("velora_cart", store.cart);
  } catch {
    if (quantity <= 0) {
      store.cart.items = store.cart.items.filter(it => it.id !== itemId);
    } else {
      const target = store.cart.items.find(it => it.id === itemId);
      if (target) {
        target.quantity = quantity;
        target.lineTotal = Number((target.unitPrice * quantity).toFixed(2));
      }
    }
    recomputeLocalCart();
  }
  notifyState();
}

export async function removeCartItem(itemId) {
  try {
    const res = await api.removeCartItem(itemId);
    store.cart = res.cart;
    writeJson("velora_cart", store.cart);
  } catch {
    store.cart.items = store.cart.items.filter(it => it.id !== itemId);
    recomputeLocalCart();
  }
  notifyState();
}

export async function applyPromoCode(code) {
  const clean = String(code || "").trim().toUpperCase();
  try {
    const res = await api.setCartPromo(clean);
    if (!res.valid) return { valid: false, error: res.error || "Invalid or expired promo code." };
    store.cart = res.cart;
    writeJson("velora_cart", store.cart);
    notifyState();
    return { valid: true, cart: store.cart };
  } catch (err) {
    if (err.status === 400) return { valid: false, error: err.message };
    // offline fallback
    if (!clean) {
      store.cart.promoCode = null;
      recomputeLocalCart();
      notifyState();
      return { valid: true, cleared: true };
    }
    if (!CONFIG.PROMO_CODES[clean]) {
      return { valid: false, error: "Invalid or expired promo code." };
    }
    store.cart.promoCode = clean;
    recomputeLocalCart();
    notifyState();
    return { valid: true, cart: store.cart };
  }
}

export async function toggleGiftWrap(enabled) {
  try {
    const res = await api.setCartGiftWrap(enabled);
    store.cart = res.cart;
    writeJson("velora_cart", store.cart);
  } catch {
    store.cart.giftWrap = Boolean(enabled);
    recomputeLocalCart();
  }
  notifyState();
}

export async function clearCartState() {
  store.cart.items = [];
  store.cart.promoCode = null;
  store.cart.giftWrap = false;
  recomputeLocalCart();
  notifyState();
}

export async function toggleWishlist(productId) {
  const pid = Number(productId);
  try {
    const res = await api.toggleWishlist(pid);
    store.wishlist = res.items.map(i => i.productId);
    writeJson("velora_wishlist", store.wishlist);
    notifyState();
    return res.saved;
  } catch {
    const idx = store.wishlist.indexOf(pid);
    let saved = false;
    if (idx >= 0) store.wishlist.splice(idx, 1);
    else {
      store.wishlist.unshift(pid);
      saved = true;
    }
    writeJson("velora_wishlist", store.wishlist);
    notifyState();
    return saved;
  }
}

export function toggleCompare(productId) {
  const pid = Number(productId);
  const idx = store.compare.indexOf(pid);
  if (idx >= 0) {
    store.compare.splice(idx, 1);
    writeJson("velora_compare", store.compare);
    notifyState();
    return { added: false };
  }
  if (store.compare.length >= 3) {
    return { error: "You can compare up to 3 pieces at a time." };
  }
  store.compare.push(pid);
  writeJson("velora_compare", store.compare);
  notifyState();
  return { added: true };
}

export function pushRecentViewed(productId) {
  const pid = Number(productId);
  store.recent = [pid, ...store.recent.filter(id => id !== pid)].slice(0, 8);
  writeJson("velora_recent", store.recent);
}

export function pushRecentSearch(term) {
  const t = String(term || "").trim();
  if (!t) return;
  store.recentSearches = [t, ...store.recentSearches.filter(x => x.toLowerCase() !== t.toLowerCase())].slice(0, 6);
  writeJson("velora_recent_searches", store.recentSearches);
}

export function saveLocalOrder(order) {
  store.localOrders = [order, ...store.localOrders.filter(o => o.orderNumber !== order.orderNumber)].slice(0, 20);
  writeJson("velora_orders_local", store.localOrders);
}

export function saveGiftCardOrder(card) {
  store.giftCards = [card, ...store.giftCards];
  writeJson("velora_gift_cards", store.giftCards);
}

export function saveAppointmentRequest(req) {
  store.appointments = [req, ...store.appointments];
  writeJson("velora_appointments", store.appointments);
}

export function setAuthSession(user, token) {
  store.user = user;
  if (user && token) {
    localStorage.setItem("velora_token", token);
    writeJson("velora_user", user);
  } else {
    localStorage.removeItem("velora_token");
    localStorage.removeItem("velora_user");
  }
  notifyState();
}
