// API Client with graceful fallback to ./data/products.json when served statically

function isStaticOnly() {
  return document.querySelector('meta[name="velora-api-mode"]')?.content === "static";
}

function getSessionId() {
  let sid = localStorage.getItem("velora_session_id");
  if (!sid) {
    sid = "vlr_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem("velora_session_id", sid);
  }
  return sid;
}

function getHeaders(extra = {}) {
  const headers = {
    "Content-Type": "application/json",
    "x-velora-session": getSessionId(),
    ...extra
  };
  const token = localStorage.getItem("velora_token");
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function request(url, options = {}) {
  if (isStaticOnly()) {
    throw new Error("Static demo mode");
  }
  const res = await fetch(url, {
    ...options,
    headers: getHeaders(options.headers || {})
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

let cachedFallbackProducts = null;

export async function loadAllProductsFallback() {
  if (cachedFallbackProducts) return cachedFallbackProducts;
  try {
    const res = await request("/api/products?limit=100&page=1");
    cachedFallbackProducts = res.items || [];
    return cachedFallbackProducts;
  } catch {
    for (const candidate of ["./data/products.json", "/data/products.json", "../../data/products.json"]) {
      try {
        const r = await fetch(candidate);
        if (r.ok) {
          cachedFallbackProducts = await r.json();
          return cachedFallbackProducts;
        }
      } catch {
        // try next fallback path
      }
    }
    return [];
  }
}

export async function fetchProducts(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "all") qs.set(k, v);
  });
  try {
    return await request(`/api/products?${qs.toString()}`);
  } catch {
    // Offline/static fallback filter + paginate locally
    const all = await loadAllProductsFallback();
    let list = [...all];
    if (params.category && params.category !== "all") list = list.filter(p => p.category === params.category);
    if (params.subcategory) list = list.filter(p => p.subcategory.toLowerCase() === params.subcategory.toLowerCase());
    if (params.color && params.color !== "all") list = list.filter(p => p.colors.some(c => c.code === params.color));
    if (params.size && params.size !== "all") list = list.filter(p => p.variants.some(v => v.size === params.size && v.stock > 0));
    if (params.minPrice) list = list.filter(p => p.price >= Number(params.minPrice));
    if (params.maxPrice) list = list.filter(p => p.price <= Number(params.maxPrice));
    if (params.sale === "true" || params.sale === true) list = list.filter(p => p.isPrivateSale);
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }
    if (params.sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (params.sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (params.sort === "newest") list.sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.id - a.id);
    else if (params.sort === "rating") list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);

    const limit = parseInt(params.limit, 10) || 16;
    const page = parseInt(params.page, 10) || 1;
    const total = list.length;
    const items = list.slice((page - 1) * limit, page * limit);
    return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
  }
}

export async function fetchProductDetail(idOrSlug) {
  try {
    const res = await request(`/api/products/${encodeURIComponent(idOrSlug)}`);
    return res.product;
  } catch {
    const all = await loadAllProductsFallback();
    const p = all.find(x => String(x.id) === String(idOrSlug) || x.slug === idOrSlug);
    if (!p) return null;
    const related = all.filter(x => x.id !== p.id && x.category === p.category).slice(0, 4);
    return { ...p, reviewsList: [], related };
  }
}

export async function fetchLatestReviews(limit = 6) {
  try {
    const res = await request(`/api/products/reviews/latest?limit=${limit}`);
    return res.reviews || [];
  } catch {
    return [];
  }
}

export const api = {
  getSessionId,
  fetchProducts,
  fetchProductDetail,
  fetchLatestReviews,
  loadAllProductsFallback,
  getCart: () => request("/api/cart"),
  addCartItem: payload => request("/api/cart/items", { method: "POST", body: JSON.stringify(payload) }),
  updateCartItem: (itemId, quantity) => request(`/api/cart/items/${itemId}`, { method: "PATCH", body: JSON.stringify({ quantity }) }),
  removeCartItem: itemId => request(`/api/cart/items/${itemId}`, { method: "DELETE" }),
  setCartPromo: code => request("/api/cart/promo", { method: "POST", body: JSON.stringify({ code }) }),
  setCartGiftWrap: enabled => request("/api/cart/gift-wrap", { method: "POST", body: JSON.stringify({ enabled }) }),
  validatePromo: code => request("/api/promo/validate", { method: "POST", body: JSON.stringify({ code }) }),
  placeOrder: payload => request("/api/orders", { method: "POST", body: JSON.stringify(payload) }),
  trackOrder: num => request(`/api/orders/track/${encodeURIComponent(num)}`),
  getWishlist: () => request("/api/wishlist"),
  toggleWishlist: productId => request("/api/wishlist/toggle", { method: "POST", body: JSON.stringify({ productId }) }),
  postReview: (productId, payload) => request(`/api/products/${productId}/reviews`, { method: "POST", body: JSON.stringify(payload) }),
  subscribeNewsletter: email => request("/api/newsletter", { method: "POST", body: JSON.stringify({ email }) }),
  notifyBackInStock: payload => request("/api/notify", { method: "POST", body: JSON.stringify(payload) }),
  register: payload => request("/api/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: payload => request("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  getProfile: () => request("/api/auth/me"),
  addAddress: payload => request("/api/auth/addresses", { method: "POST", body: JSON.stringify(payload) })
};
