import { api } from "../api.js";
import { productCardHTML, skeletonGridHTML, escapeHtml } from "../components.js";

const shopState = {
  category: "all",
  subcategory: "",
  color: "all",
  size: "all",
  maxPrice: "",
  search: "",
  sale: false,
  sort: "featured",
  page: 1,
  limit: 16,
  loadedItems: [],
  total: 0,
  totalPages: 1
};

export async function renderShop(params = {}) {
  const root = document.getElementById("view-shop");
  if (!root) return;

  if (params.cat !== undefined) shopState.category = params.cat || "all";
  if (params.subcategory !== undefined) shopState.subcategory = params.subcategory || "";
  if (params.sort !== undefined) shopState.sort = params.sort || "featured";
  if (params.search !== undefined) shopState.search = params.search || "";
  if (params.sale !== undefined) shopState.sale = Boolean(params.sale);
  if (params.resetPage !== false) shopState.page = 1;

  const categories = ["all", "women", "men", "perfume", "watches", "shoes", "bags", "jewelry"];
  const colors = ["all", "ivory", "camel", "ink", "champagne", "blush", "gold", "bordeaux", "espresso", "slate", "pearl"];
  const sizes = ["all", "XS", "S", "M", "L", "XL", "36", "37", "38", "39", "40", "41", "50ml", "100ml", "38mm", "40mm", "One Size", "S/M", "M/L"];

  root.innerHTML = `
    <section class="section-block">
      <div class="container">
        <div class="section-head" style="margin-bottom:1.25rem">
          <div>
            <div class="kicker">The Collection</div>
            <h1 class="display-title" style="font-size:clamp(1.9rem,3.5vw,2.8rem)">
              ${shopState.category === "all" ? "All Atelier Pieces" : escapeHtml(shopState.category.toUpperCase())}
              ${shopState.subcategory ? ` · ${escapeHtml(shopState.subcategory)}` : ""}
            </h1>
          </div>
          <p id="shopCountLabel" class="muted">Loading collection…</p>
        </div>

        <div class="chip-row" role="tablist" aria-label="Shop categories">
          ${categories.map(c => `
            <button type="button" class="chip${shopState.category === c ? " is-active" : ""}" data-shop-cat="${c}">
              ${c === "all" ? "All (50)" : c.charAt(0).toUpperCase() + c.slice(1)}
            </button>
          `).join("")}
        </div>

        <div class="shop-filters-panel" aria-label="Filter and sort products">
          <div class="field">
            <label for="filterSearch">Search</label>
            <input id="filterSearch" type="search" value="${escapeHtml(shopState.search)}" placeholder="Coat, silk, oud, watch…">
          </div>
          <div class="field">
            <label for="filterColor">Colour</label>
            <select id="filterColor">
              ${colors.map(c => `<option value="${c}" ${shopState.color === c ? "selected" : ""}>${c === "all" ? "All Colours" : c.charAt(0).toUpperCase() + c.slice(1)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label for="filterSize">Size</label>
            <select id="filterSize">
              ${sizes.map(s => `<option value="${s}" ${shopState.size === s ? "selected" : ""}>${s === "all" ? "All Sizes" : s}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label for="filterPrice">Price Ceiling</label>
            <select id="filterPrice">
              <option value="" ${!shopState.maxPrice ? "selected" : ""}>Any Price</option>
              <option value="200" ${shopState.maxPrice === "200" ? "selected" : ""}>Up to $200</option>
              <option value="350" ${shopState.maxPrice === "350" ? "selected" : ""}>Up to $350</option>
              <option value="500" ${shopState.maxPrice === "500" ? "selected" : ""}>Up to $500</option>
              <option value="1000" ${shopState.maxPrice === "1000" ? "selected" : ""}>Up to $1,000</option>
            </select>
          </div>
        </div>

        <div class="shop-toolbar">
          <div style="display:flex;gap:0.65rem;align-items:center;flex-wrap:wrap">
            <label style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.86rem;cursor:pointer">
              <input type="checkbox" id="filterSaleOnly" ${shopState.sale ? "checked" : ""}>
              Private Sale Only
            </label>
            <button type="button" class="btn btn-ghost btn-sm" id="resetShopFilters">Reset Filters</button>
          </div>
          <div style="display:flex;align-items:center;gap:0.6rem">
            <label for="shopSort" class="muted" style="font-size:0.82rem;text-transform:uppercase;letter-spacing:0.1em">Sort</label>
            <select id="shopSort" style="padding:0.45rem 0.75rem;border:1px solid var(--champagne);background:var(--card)">
              <option value="featured" ${shopState.sort === "featured" ? "selected" : ""}>Featured</option>
              <option value="price-asc" ${shopState.sort === "price-asc" ? "selected" : ""}>Price: Low to High</option>
              <option value="price-desc" ${shopState.sort === "price-desc" ? "selected" : ""}>Price: High to Low</option>
              <option value="newest" ${shopState.sort === "newest" ? "selected" : ""}>Newest</option>
              <option value="rating" ${shopState.sort === "rating" ? "selected" : ""}>Highest Rated</option>
            </select>
          </div>
        </div>

        <div class="product-grid" id="shopGrid">${skeletonGridHTML(8)}</div>
        <div class="pagination-bar" id="shopPagination"></div>
      </div>
    </section>
  `;

  async function loadPage({ append = false } = {}) {
    const grid = root.querySelector("#shopGrid");
    const pag = root.querySelector("#shopPagination");
    const countLabel = root.querySelector("#shopCountLabel");
    if (!append) grid.innerHTML = skeletonGridHTML(8);

    const res = await api.fetchProducts({
      category: shopState.category,
      subcategory: shopState.subcategory,
      color: shopState.color,
      size: shopState.size,
      maxPrice: shopState.maxPrice,
      search: shopState.search,
      sale: shopState.sale ? "true" : "",
      sort: shopState.sort,
      page: shopState.page,
      limit: shopState.limit
    });

    shopState.total = res.total;
    shopState.totalPages = res.totalPages;
    shopState.loadedItems = append ? [...shopState.loadedItems, ...res.items] : res.items;

    if (countLabel) {
      countLabel.textContent = `Showing ${shopState.loadedItems.length} of ${res.total} pieces`;
    }

    if (!shopState.loadedItems.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <h3>No pieces match these filters</h3>
          <p class="muted">Adjust your colour, size or price ceiling to explore our full 50-piece collection.</p>
          <button type="button" class="btn btn-primary btn-sm" id="emptyResetBtn">Show All 50 Pieces</button>
        </div>
      `;
      pag.innerHTML = "";
      grid.querySelector("#emptyResetBtn")?.addEventListener("click", resetAll);
      return;
    }

    grid.innerHTML = shopState.loadedItems.map(productCardHTML).join("");

    pag.innerHTML = `
      ${shopState.page < shopState.totalPages ? `<button type="button" class="btn btn-outline" id="loadMoreBtn">Load More (${Math.min(16, res.total - shopState.loadedItems.length)} more)</button>` : ""}
      <div class="page-numbers" aria-label="Pagination">
        ${Array.from({ length: shopState.totalPages }, (_, i) => i + 1).map(n => `
          <button type="button" class="page-btn${n === shopState.page ? " is-active" : ""}" data-page-num="${n}">${n}</button>
        `).join("")}
      </div>
    `;

    pag.querySelector("#loadMoreBtn")?.addEventListener("click", () => {
      shopState.page += 1;
      loadPage({ append: true });
    });

    pag.querySelectorAll("[data-page-num]").forEach(btn => {
      btn.addEventListener("click", () => {
        shopState.page = Number(btn.dataset.pageNum);
        loadPage({ append: false });
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }

  function resetAll() {
    shopState.category = "all";
    shopState.subcategory = "";
    shopState.color = "all";
    shopState.size = "all";
    shopState.maxPrice = "";
    shopState.search = "";
    shopState.sale = false;
    shopState.sort = "featured";
    shopState.page = 1;
    renderShop({ resetPage: false });
  }

  root.querySelectorAll("[data-shop-cat]").forEach(b => {
    b.addEventListener("click", () => {
      shopState.category = b.dataset.shopCat;
      shopState.subcategory = "";
      shopState.page = 1;
      renderShop({ resetPage: false });
    });
  });

  root.querySelector("#filterSearch")?.addEventListener("input", e => {
    shopState.search = e.target.value;
    shopState.page = 1;
    loadPage({ append: false });
  });
  root.querySelector("#filterColor")?.addEventListener("change", e => {
    shopState.color = e.target.value;
    shopState.page = 1;
    loadPage({ append: false });
  });
  root.querySelector("#filterSize")?.addEventListener("change", e => {
    shopState.size = e.target.value;
    shopState.page = 1;
    loadPage({ append: false });
  });
  root.querySelector("#filterPrice")?.addEventListener("change", e => {
    shopState.maxPrice = e.target.value;
    shopState.page = 1;
    loadPage({ append: false });
  });
  root.querySelector("#filterSaleOnly")?.addEventListener("change", e => {
    shopState.sale = e.target.checked;
    shopState.page = 1;
    loadPage({ append: false });
  });
  root.querySelector("#shopSort")?.addEventListener("change", e => {
    shopState.sort = e.target.value;
    shopState.page = 1;
    loadPage({ append: false });
  });
  root.querySelector("#resetShopFilters")?.addEventListener("click", resetAll);

  await loadPage({ append: false });
}
