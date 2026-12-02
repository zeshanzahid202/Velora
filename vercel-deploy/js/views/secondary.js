import { api } from "../api.js";
import { formatPrice } from "../currency.js";
import {
  store,
  addToCart,
  toggleWishlist,
  setAuthSession,
  saveGiftCardOrder,
  saveAppointmentRequest
} from "../state.js";
import {
  escapeHtml,
  starsHTML,
  openSizeGuide,
  openFitFinder,
  openGiftCardModal,
  openCartDrawer,
  showToast
} from "../components.js";

export function renderWishlist() {
  const root = document.getElementById("view-wishlist");
  if (!root) return;
  const items = store.wishlist.map(id => store.products.find(p => p.id === id)).filter(Boolean);

  root.innerHTML = `
    <section class="section-block">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="kicker">Saved Pieces</div>
            <h1 class="display-title" style="font-size:clamp(1.8rem,3.2vw,2.6rem)">Wishlist (${items.length})</h1>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-nav="shop">Explore More</button>
        </div>
        ${items.length ? `
          <div class="product-grid">
            ${items.map(p => `
              <article class="product-card">
                <div class="card-media">
                  <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.alt)}" data-open-product="${p.id}">
                </div>
                <div class="card-body">
                  <div class="card-cat">${escapeHtml(p.categoryLabel)}</div>
                  <button type="button" class="card-title" data-open-product="${p.id}">${escapeHtml(p.name)}</button>
                  <div class="card-price"><strong>${formatPrice(p.price)}</strong></div>
                  <div style="display:grid;gap:0.45rem;margin-top:0.65rem">
                    <button type="button" class="btn btn-primary btn-sm" data-move-bag="${p.id}">Move to Bag</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-remove-wish="${p.id}">Remove</button>
                  </div>
                </div>
              </article>
            `).join("")}
          </div>
        ` : `
          <div class="empty-state">
            <h3>Your wishlist is empty</h3>
            <p class="muted">Tap the heart on any piece across the store to save it here for later.</p>
            <button type="button" class="btn btn-primary" data-nav="shop">Browse Collection</button>
          </div>
        `}
      </div>
    </section>
  `;

  root.querySelectorAll("[data-move-bag]").forEach(b => {
    b.addEventListener("click", async () => {
      const p = store.products.find(x => x.id === Number(b.dataset.moveBag));
      if (!p) return;
      await addToCart(p, { quantity: 1 });
      await toggleWishlist(p.id);
      openCartDrawer();
      showToast(`${p.name} moved to your bag.`);
      renderWishlist();
    });
  });

  root.querySelectorAll("[data-remove-wish]").forEach(b => {
    b.addEventListener("click", async () => {
      await toggleWishlist(Number(b.dataset.removeWish));
      renderWishlist();
    });
  });
}

export function renderCompare() {
  const root = document.getElementById("view-compare");
  if (!root) return;
  const items = store.compare.map(id => store.products.find(p => p.id === id)).filter(Boolean);

  root.innerHTML = `
    <section class="section-block">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="kicker">Side by Side</div>
            <h1 class="display-title" style="font-size:clamp(1.8rem,3.2vw,2.6rem)">Compare Pieces (${items.length}/3)</h1>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-nav="shop">Add Pieces from Shop</button>
        </div>
        ${items.length ? `
          <div class="compare-table-wrap">
            <table class="compare-table">
              <tbody>
                <tr>
                  <th>Piece</th>
                  ${items.map(p => `
                    <td>
                      <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.alt)}" style="width:140px;height:185px;object-fit:cover;margin-bottom:0.65rem;border:1px solid var(--champagne)">
                      <div><button type="button" class="card-title" data-open-product="${p.id}">${escapeHtml(p.name)}</button></div>
                    </td>
                  `).join("")}
                </tr>
                <tr><th>Category</th>${items.map(p => `<td>${escapeHtml(p.categoryLabel)}</td>`).join("")}</tr>
                <tr><th>Price</th>${items.map(p => `<td><strong>${formatPrice(p.price)}</strong>${p.wasPrice ? ` <span class="price-was">${formatPrice(p.wasPrice)}</span>` : ""}</td>`).join("")}</tr>
                <tr><th>Rating</th>${items.map(p => `<td><span class="card-stars">${starsHTML(p.rating)}</span> (${p.reviewCount})</td>`).join("")}</tr>
                <tr><th>Colours</th>${items.map(p => `<td>${p.colors.map(c => escapeHtml(c.name)).join(", ")}</td>`).join("")}</tr>
                <tr><th>Sizes</th>${items.map(p => `<td>${p.sizes.map(escapeHtml).join(", ")}</td>`).join("")}</tr>
                <tr><th>Atelier Stock</th>${items.map(p => `<td>${p.totalStock} units available</td>`).join("")}</tr>
                <tr><th>Fit Verdict</th>${items.map(p => `<td>${escapeHtml(p.fitConfidence)}</td>`).join("")}</tr>
                <tr>
                  <th>Action</th>
                  ${items.map(p => `<td><button type="button" class="btn btn-primary btn-sm" data-cmp-add="${p.id}">Add to Bag</button></td>`).join("")}
                </tr>
              </tbody>
            </table>
          </div>
        ` : `
          <div class="empty-state">
            <h3>No pieces selected to compare</h3>
            <p class="muted">Tap “Compare” on up to 3 pieces in the Shop to inspect price, sizing, fabric and stock side by side.</p>
            <button type="button" class="btn btn-primary" data-nav="shop">Browse Shop</button>
          </div>
        `}
      </div>
    </section>
  `;

  root.querySelectorAll("[data-cmp-add]").forEach(b => {
    b.addEventListener("click", async () => {
      const p = store.products.find(x => x.id === Number(b.dataset.cmpAdd));
      if (!p) return;
      await addToCart(p, { quantity: 1 });
      openCartDrawer();
      showToast(`${p.name} added to bag.`);
    });
  });
}

export function renderLookbook() {
  const root = document.getElementById("view-lookbook");
  if (!root) return;
  const chapters = [
    {
      title: "Chapter I · Ivory Architecture",
      subtitle: "Cashmere coats and fluid mulberry silk cut for quiet rooms and winter daylight.",
      img: "assets/images/editorial/hero-velora.jpg",
      productIds: [7, 2, 42]
    },
    {
      title: "Chapter II · Midnight Tailoring",
      subtitle: "Half-canvassed charcoal wool and silk satin lapels anchored by Swiss dress horology.",
      img: "assets/images/editorial/editorial-men.jpg",
      productIds: [13, 14, 30]
    },
    {
      title: "Chapter III · Objects of Permanence",
      subtitle: "Grasse extraits, Tuscan full-grain leather and 18k gold vermeil.",
      img: "assets/images/editorial/editorial-bags.jpg",
      productIds: [24, 41, 47]
    },
    {
      title: "Chapter IV · Atelier Stride",
      subtitle: "Tailored wool-silk suiting paired with hand-lasted Spanish footwear.",
      img: "assets/images/editorial/editorial-women.jpg",
      productIds: [6, 8, 35]
    }
  ];

  root.innerHTML = `
    <section class="section-block">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="kicker">Autumn / Winter 2026</div>
            <h1 class="display-title" style="font-size:clamp(2rem,4vw,3.2rem)">AW26 Editorial Lookbook</h1>
          </div>
          <p>Four studies in proportion, restraint and tactile permanence. Select any piece beneath a plate to inspect fit and availability.</p>
        </div>

        <div class="lookbook-grid">
          ${chapters.map(ch => `
            <article class="lookbook-card">
              <img src="${ch.img}" alt="${escapeHtml(ch.title)}" loading="lazy">
              <div class="lookbook-card-body">
                <h2 style="font-family:var(--font-display);margin:0 0 0.4rem">${escapeHtml(ch.title)}</h2>
                <p class="muted" style="margin:0 0 1rem;font-size:0.92rem">${escapeHtml(ch.subtitle)}</p>
                <div style="display:flex;flex-wrap:wrap;gap:0.5rem">
                  ${ch.productIds.map(id => {
                    const p = store.products.find(x => x.id === id);
                    return p ? `<button type="button" class="btn btn-outline btn-sm" data-open-product="${p.id}">${escapeHtml(p.name)} · ${formatPrice(p.price)}</button>` : "";
                  }).join("")}
                </div>
              </div>
            </article>
          `).join("")}
        </div>
      </div>
    </section>
  `;
}

export function renderAtelier() {
  const root = document.getElementById("view-atelier");
  if (!root) return;
  root.innerHTML = `
    <section class="section-block">
      <div class="container">
        <div class="spotlight-grid" style="margin-bottom:3rem">
          <div class="spotlight-media">
            <img src="assets/images/v3/p04-camel-wrap-coat.jpg" alt="VELORA atelier camel hair wrap coat">
          </div>
          <div class="spotlight-body">
            <div class="kicker">The House of VELORA</div>
            <h1 class="display-title" style="font-size:clamp(1.8rem,3.4vw,2.75rem)">Luxury without guesswork.</h1>
            <p class="muted">VELORA began with a straightforward conviction: buying fine tailoring, silk, fragrance or leather online should carry the same certainty as standing inside a private fitting room.</p>
            <p class="muted">Every batch is numbered in small runs across Porto, Biella, Tuscany and Grasse. Every garment publishes real model measurements, real stock per variant, and straightforward 30-day returns.</p>
            <button type="button" class="btn btn-primary" data-nav="shop">Explore the Atelier</button>
          </div>
        </div>

        <div class="usp-pillars">
          <div class="usp-pillar">
            <div class="kicker">Materials</div>
            <h3>Traceable Fibres</h3>
            <p class="muted">22-momme Grade-6A mulberry silk, double-faced virgin wool, and vegetable-tanned full-grain Tuscan calfskin.</p>
          </div>
          <div class="usp-pillar">
            <div class="kicker">Construction</div>
            <h3>Hand-Finished Seams</h3>
            <p class="muted">Half-canvassed jackets, French silk seams and Blake-welted soles engineered to be worn for decades, not seasons.</p>
          </div>
          <div class="usp-pillar">
            <div class="kicker">Transparency</div>
            <h3>Honest Inventory</h3>
            <p class="muted">Zero inflated countdowns and zero fabricated scarcity. When a size hits zero, you can register once for a restock note.</p>
          </div>
          <div class="usp-pillar">
            <div class="kicker">Care</div>
            <h3>30-Day Confidence</h3>
            <p class="muted">Try your size at home with complimentary express delivery over $150 and effortless 30-day returns.</p>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderHelp(params = {}) {
  const root = document.getElementById("view-help");
  if (!root) return;

  const faqs = [
    { q: "How long does delivery take?", a: "Orders placed before 14:00 dispatch within 48 hours. Standard courier arrives in 3–5 business days (complimentary over $150). Priority Air Express arrives in 1–2 business days." },
    { q: "How do 30-day returns work?", a: "Unworn items with original tags and seals may be returned within 30 days of delivery for a full refund or size exchange." },
    { q: "How accurate is the Fit Finder?", a: "Our Fit Finder cross-references your height, weight and fit preference against each garment block's shoulder and chest tolerances." },
    { q: "Are promo codes compatible with the 3-piece bundle?", a: "Selecting 3 or more pieces automatically unlocks our highest 15% Bundle Privilege. On 1–2 piece orders, promo code VELORA10 applies 10% savings." },
    { q: "Are all products authentic?", a: "Yes. Every garment, fragrance flacon, bag, jewel and timepiece ships directly from VELORA with its registered SKU and care card." }
  ];

  root.innerHTML = `
    <section class="section-block">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="kicker">Client Care</div>
            <h1 class="display-title" style="font-size:clamp(1.8rem,3.4vw,2.75rem)">Help, Tracking &amp; Appointments</h1>
          </div>
          <div style="display:flex;gap:0.6rem;flex-wrap:wrap">
            <button type="button" class="btn btn-outline btn-sm" id="helpSizeGuideBtn">Open Size Guide</button>
            <button type="button" class="btn btn-outline btn-sm" id="helpFitFinderBtn">Open Fit Finder</button>
            <button type="button" class="btn btn-gold btn-sm" id="helpGiftCardBtn">Purchase Gift Card</button>
          </div>
        </div>

        <div class="account-grid" style="margin-bottom:3rem">
          <!-- ORDER TRACKING TOOL (#49) -->
          <div class="summary-box">
            <div class="kicker">Live Dispatch Lookup</div>
            <h2 style="font-family:var(--font-display);margin:0">Track Your Order</h2>
            <p class="muted" style="margin:0;font-size:0.9rem">Enter the order reference returned at checkout (e.g. VLR-20261203-...).</p>
            <form id="orderTrackForm" style="display:flex;gap:0.5rem;flex-wrap:wrap">
              <input type="text" name="orderNumber" value="${escapeHtml(params.trackOrder || "")}" required placeholder="VLR-YYYYMMDD-XXXX" aria-label="Order reference number" style="flex:1;min-width:190px;padding:0.7rem 0.9rem;border:1px solid var(--champagne)">
              <button type="submit" class="btn btn-primary btn-sm">Track Order</button>
            </form>
            <div id="orderTrackResult"></div>
          </div>

          <!-- STYLING APPOINTMENT REQUEST -->
          <div class="summary-box">
            <div class="kicker">Private Salon</div>
            <h2 style="font-family:var(--font-display);margin:0">Request a Styling Appointment</h2>
            <p class="muted" style="margin:0;font-size:0.9rem">Submit a request for a virtual or salon wardrobe consultation. Requests are logged honestly as pending review.</p>
            <form id="appointmentForm" style="display:grid;gap:0.65rem">
              <div class="field"><label for="apptName">Full Name</label><input id="apptName" name="name" required></div>
              <div class="field"><label for="apptEmail">Email</label><input id="apptEmail" name="email" type="email" required></div>
              <div class="field"><label for="apptDate">Preferred Date</label><input id="apptDate" name="date" type="date" required></div>
              <button type="submit" class="btn btn-outline btn-sm">Submit Request</button>
              <div class="form-msg" id="apptMsg"></div>
            </form>
          </div>
        </div>

        <!-- FAQ ACCORDION (#10, #33) -->
        <div class="summary-box" style="margin-bottom:2.5rem">
          <h2 style="font-family:var(--font-display);margin:0 0 0.5rem">Frequently Asked Questions</h2>
          ${faqs.map((f, i) => `
            <div class="accordion-item${i === 0 ? " is-open" : ""}">
              <button type="button" class="accordion-trigger" data-help-acc>${escapeHtml(f.q)} <span>${i === 0 ? "−" : "+"}</span></button>
              <div class="accordion-panel">${escapeHtml(f.a)}</div>
            </div>
          `).join("")}
        </div>

        <!-- HONEST CONTACT STRIP (S7 — No invented address/email/phone) -->
        <div class="summary-box" style="background:var(--ivory-soft)">
          <div class="kicker">Flagship &amp; Client Desk</div>
          <h2 style="font-family:var(--font-display);margin:0">Contact Details</h2>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1rem;font-size:0.9rem">
            <div><strong>Flagship Address</strong><br><span class="muted">[Store Address — To Be Provided]</span></div>
            <div><strong>Client Concierge Email</strong><br><span class="muted">[Contact Email — To Be Provided]</span></div>
            <div><strong>Telephone</strong><br><span class="muted">[Phone Number — To Be Provided]</span></div>
          </div>
        </div>
      </div>
    </section>
  `;

  root.querySelector("#helpSizeGuideBtn")?.addEventListener("click", openSizeGuide);
  root.querySelector("#helpFitFinderBtn")?.addEventListener("click", () => openFitFinder());
  root.querySelector("#helpGiftCardBtn")?.addEventListener("click", openGiftCardModal);

  root.querySelectorAll("[data-help-acc]").forEach(btn => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".accordion-item");
      const open = item.classList.toggle("is-open");
      btn.querySelector("span").textContent = open ? "−" : "+";
    });
  });

  const trackForm = root.querySelector("#orderTrackForm");
  const trackOut = root.querySelector("#orderTrackResult");

  async function lookupOrder(num) {
    if (!num) return;
    trackOut.innerHTML = `<p class="muted">Looking up ${escapeHtml(num)}…</p>`;
    let order = null;
    try {
      const res = await api.trackOrder(num);
      order = res.order;
    } catch {
      order = store.localOrders.find(o => o.orderNumber.toUpperCase() === num.toUpperCase()) || null;
    }
    if (!order) {
      trackOut.innerHTML = `<div class="form-msg is-error">No order found with reference “${escapeHtml(num)}”.</div>`;
      return;
    }
    trackOut.innerHTML = `
      <div class="fit-box" style="margin-top:0.75rem;border-color:var(--gold)">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.5rem">
          <strong>${escapeHtml(order.orderNumber)}</strong>
          <span class="badge badge-gold">${escapeHtml(order.status)}</span>
        </div>
        <div>Total: <strong>${formatPrice(order.total)}</strong> · Payment Mode: ${escapeHtml(order.paymentMode || "DEMO")}</div>
        <ul style="margin:0.4rem 0 0;padding-left:1.1rem;font-size:0.84rem">
          ${(order.statusHistory || []).map(s => `<li><strong>${escapeHtml(s.step)}</strong> — <span class="muted">${escapeHtml(s.note)}</span></li>`).join("")}
        </ul>
      </div>
    `;
  }

  trackForm?.addEventListener("submit", e => {
    e.preventDefault();
    lookupOrder(trackForm.orderNumber.value.trim());
  });
  if (params.trackOrder) lookupOrder(params.trackOrder);

  const apptForm = root.querySelector("#appointmentForm");
  const apptMsg = root.querySelector("#apptMsg");
  apptForm?.addEventListener("submit", e => {
    e.preventDefault();
    saveAppointmentRequest({
      id: Date.now(),
      name: apptForm.name.value.trim(),
      email: apptForm.email.value.trim(),
      date: apptForm.date.value,
      status: "Request Received (Pending Confirmation)"
    });
    apptMsg.className = "form-msg is-success";
    apptMsg.textContent = "Request received — our salon concierge will follow up with confirmed availability.";
    apptForm.reset();
  });
}

export async function renderAccount() {
  const root = document.getElementById("view-account");
  if (!root) return;

  if (!store.user) {
    root.innerHTML = `
      <section class="section-block">
        <div class="container">
          <div class="section-head">
            <div>
              <div class="kicker">Client Profile</div>
              <h1 class="display-title" style="font-size:clamp(1.8rem,3.2vw,2.6rem)">Sign In or Register</h1>
            </div>
          </div>
          <div class="account-grid">
            <form id="loginForm" class="summary-box">
              <h2 style="font-family:var(--font-display);margin:0">Sign In</h2>
              <div class="field"><label for="loginEmail">Email</label><input id="loginEmail" name="email" type="email" required></div>
              <div class="field"><label for="loginPass">Password</label><input id="loginPass" name="password" type="password" required minlength="6"></div>
              <button type="submit" class="btn btn-primary">Sign In</button>
              <div class="form-msg" id="loginMsg"></div>
            </form>

            <form id="registerForm" class="summary-box">
              <h2 style="font-family:var(--font-display);margin:0">Create Account</h2>
              <div class="field"><label for="regName">Full Name</label><input id="regName" name="name" required></div>
              <div class="field"><label for="regEmail">Email</label><input id="regEmail" name="email" type="email" required></div>
              <div class="field"><label for="regPass">Password (min 6 chars)</label><input id="regPass" name="password" type="password" required minlength="6"></div>
              <button type="submit" class="btn btn-outline">Register</button>
              <div class="form-msg" id="registerMsg"></div>
            </form>
          </div>
        </div>
      </section>
    `;

    root.querySelector("#loginForm")?.addEventListener("submit", async e => {
      e.preventDefault();
      const f = e.target;
      const msg = root.querySelector("#loginMsg");
      try {
        const res = await api.login({ email: f.email.value.trim(), password: f.password.value });
        setAuthSession(res.user, res.token);
        showToast(`Welcome back, ${res.user.name}.`);
        renderAccount();
      } catch (err) {
        msg.className = "form-msg is-error";
        msg.textContent = err.message || "Invalid credentials.";
      }
    });

    root.querySelector("#registerForm")?.addEventListener("submit", async e => {
      e.preventDefault();
      const f = e.target;
      const msg = root.querySelector("#registerMsg");
      try {
        const res = await api.register({ name: f.name.value.trim(), email: f.email.value.trim(), password: f.password.value });
        setAuthSession(res.user, res.token);
        showToast(`Account created — 50 welcome loyalty points credited.`);
        renderAccount();
      } catch (err) {
        msg.className = "form-msg is-error";
        msg.textContent = err.message || "Registration failed.";
      }
    });
    return;
  }

  let profileData = { user: store.user, orders: store.localOrders, addresses: [] };
  try {
    const res = await api.getProfile();
    profileData = {
      user: res.user,
      orders: res.orders?.length ? res.orders : store.localOrders,
      addresses: res.addresses || []
    };
    setAuthSession(res.user, localStorage.getItem("velora_token"));
  } catch {
    // keep cached profile + localOrders
  }

  root.innerHTML = `
    <section class="section-block">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="kicker">Welcome Back</div>
            <h1 class="display-title" style="font-size:clamp(1.8rem,3.2vw,2.6rem)">${escapeHtml(profileData.user.name)}</h1>
            <p class="muted">${escapeHtml(profileData.user.email)} · <strong>${profileData.user.loyalty_points || 0} Loyalty Points</strong></p>
          </div>
          <div style="display:flex;gap:0.65rem;flex-wrap:wrap">
            <button type="button" class="btn btn-outline btn-sm" data-nav="wishlist">Wishlist (${store.wishlist.length})</button>
            <button type="button" class="btn btn-ghost btn-sm" id="logoutBtn">Sign Out</button>
          </div>
        </div>

        <div class="account-grid">
          <div class="summary-box">
            <h2 style="font-family:var(--font-display);margin:0">Order History</h2>
            ${profileData.orders.length ? profileData.orders.map(o => `
              <div style="padding:0.85rem;border:1px solid var(--champagne);background:var(--ivory-soft)">
                <div style="display:flex;justify-content:space-between;gap:0.5rem">
                  <strong>${escapeHtml(o.orderNumber)}</strong>
                  <span class="badge badge-gold">${escapeHtml(o.status)}</span>
                </div>
                <div class="muted" style="font-size:0.84rem">${formatPrice(o.total)} · ${escapeHtml(o.paymentMode || "DEMO")}</div>
              </div>
            `).join("") : `<p class="muted">No orders recorded yet.</p>`}
          </div>

          <div class="summary-box">
            <h2 style="font-family:var(--font-display);margin:0">Saved Addresses</h2>
            ${profileData.addresses.map(a => `
              <div style="padding:0.75rem;border:1px solid var(--champagne)">
                <strong>${escapeHtml(a.label)} — ${escapeHtml(a.full_name)}</strong>
                <div class="muted" style="font-size:0.86rem">${escapeHtml(a.line1)}, ${escapeHtml(a.city)} ${escapeHtml(a.postal_code)}, ${escapeHtml(a.country)}</div>
              </div>
            `).join("")}
            <form id="addAddressForm" style="display:grid;gap:0.65rem;margin-top:0.5rem">
              <div class="field"><label for="addrLabel">Label</label><input id="addrLabel" name="label" value="Home" required></div>
              <div class="field"><label for="addrFullName">Full Name</label><input id="addrFullName" name="fullName" value="${escapeHtml(profileData.user.name)}" required></div>
              <div class="field"><label for="addrLine1">Street</label><input id="addrLine1" name="line1" required></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem">
                <div class="field"><label for="addrCity">City</label><input id="addrCity" name="city" required></div>
                <div class="field"><label for="addrPostal">Postal</label><input id="addrPostal" name="postalCode" required></div>
              </div>
              <div class="field"><label for="addrCountry">Country</label><input id="addrCountry" name="country" required></div>
              <button type="submit" class="btn btn-outline btn-sm">Save Address</button>
            </form>
          </div>
        </div>
      </div>
    </section>
  `;

  root.querySelector("#logoutBtn")?.addEventListener("click", () => {
    setAuthSession(null, null);
    showToast("Signed out.");
    renderAccount();
  });

  root.querySelector("#addAddressForm")?.addEventListener("submit", async e => {
    e.preventDefault();
    const f = e.target;
    try {
      await api.addAddress({
        label: f.label.value.trim(),
        fullName: f.fullName.value.trim(),
        line1: f.line1.value.trim(),
        city: f.city.value.trim(),
        postalCode: f.postalCode.value.trim(),
        country: f.country.value.trim(),
        isDefault: true
      });
      showToast("Address saved.");
      renderAccount();
    } catch (err) {
      showToast(err.message || "Could not save address.", true);
    }
  });
}
