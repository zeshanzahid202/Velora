import { CONFIG } from "../config.js";
import { api } from "../api.js";
import { formatPrice, getCurrency } from "../currency.js";
import {
  store,
  updateCartItemQty,
  removeCartItem,
  applyPromoCode,
  toggleGiftWrap,
  clearCartState,
  saveLocalOrder
} from "../state.js";
import { escapeHtml, showToast } from "../components.js";

let checkoutStep = 1;
let lastConfirmedOrder = null;

export function renderCart() {
  const root = document.getElementById("view-cart");
  if (!root) return;
  const cart = store.cart;

  if (!cart.items.length) {
    root.innerHTML = `
      <section class="section-block">
        <div class="container">
          <div class="empty-state">
            <div class="kicker">Shopping Bag</div>
            <h1>Your bag is currently empty</h1>
            <p class="muted">Select tailoring, silk essentials, fragrance or watches to begin.</p>
            <button type="button" class="btn btn-primary" data-nav="shop">Explore the Collection</button>
          </div>
        </div>
      </section>
    `;
    return;
  }

  const pct = Math.min(100, Math.round(((cart.subtotal - cart.bundleDiscount - cart.promoDiscount) / CONFIG.FREE_SHIPPING_USD) * 100));

  root.innerHTML = `
    <section class="section-block">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="kicker">Your Selection</div>
            <h1 class="display-title" style="font-size:clamp(1.8rem,3.2vw,2.6rem)">Shopping Bag (${cart.itemCount})</h1>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-nav="shop">Continue Shopping</button>
        </div>

        <div class="ship-meter" style="margin-bottom:1.75rem;border:1px solid var(--champagne)">
          <div>
            ${cart.freeShippingRemaining <= 0
              ? `You have unlocked <strong>complimentary express shipping</strong>.`
              : `Add <strong>${formatPrice(cart.freeShippingRemaining)}</strong> more to unlock complimentary express shipping (free over ${formatPrice(CONFIG.FREE_SHIPPING_USD)}).`}
          </div>
          <div class="ship-bar"><div class="ship-fill" style="width:${Math.max(0, pct)}%"></div></div>
        </div>

        <div class="cart-layout">
          <div style="display:grid;gap:1rem">
            ${cart.items.map(it => `
              <article class="summary-box" style="grid-template-columns:96px 1fr;gap:1.15rem;align-items:center">
                <img src="${escapeHtml(it.image)}" alt="${escapeHtml(it.alt || it.name)}" style="width:96px;height:124px;object-fit:cover;border:1px solid var(--champagne)">
                <div style="display:grid;gap:0.45rem">
                  <div style="display:flex;justify-content:space-between;gap:1rem">
                    <button type="button" class="card-title" data-open-product="${it.productId}">${escapeHtml(it.name)}</button>
                    <button type="button" class="muted" data-cart-remove="${it.id}">Remove</button>
                  </div>
                  <div class="muted" style="font-size:0.85rem">Colour: ${escapeHtml(it.color)} · Size: ${escapeHtml(it.size)}</div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.35rem;flex-wrap:wrap;gap:0.5rem">
                    <div class="qty-stepper">
                      <button type="button" data-cart-qty="${it.id}" data-delta="-1" aria-label="Decrease quantity">−</button>
                      <span>${it.quantity}</span>
                      <button type="button" data-cart-qty="${it.id}" data-delta="1" aria-label="Increase quantity">+</button>
                    </div>
                    <strong>${formatPrice(it.unitPrice * it.quantity)}</strong>
                  </div>
                </div>
              </article>
            `).join("")}
          </div>

          <aside class="summary-box">
            <h2 style="font-family:var(--font-display);margin:0;font-size:1.25rem">Order Summary</h2>
            <div class="summary-row"><span>Subtotal</span><strong>${formatPrice(cart.subtotal)}</strong></div>
            ${cart.bundleApplied ? `<div class="summary-row" style="color:var(--gold)"><span>3+ Piece Bundle Privilege (15% off)</span><strong>−${formatPrice(cart.bundleDiscount)}</strong></div>` : ""}
            ${cart.promoDiscount > 0 ? `<div class="summary-row" style="color:var(--gold)"><span>Promo (${escapeHtml(cart.promoCode)} · 10%)</span><strong>−${formatPrice(cart.promoDiscount)}</strong></div>` : ""}
            <div class="summary-row"><span>Shipping</span><strong>${cart.shippingFee === 0 ? "Complimentary" : formatPrice(cart.shippingFee)}</strong></div>

            <label style="display:flex;align-items:center;gap:0.55rem;padding:0.7rem;background:var(--ivory-soft);border:1px solid var(--champagne);cursor:pointer;font-size:0.88rem">
              <input type="checkbox" id="cartGiftWrapCb" ${cart.giftWrap ? "checked" : ""}>
              <span>Add Signature Ivory Gift Box (+${formatPrice(CONFIG.GIFT_WRAP_USD)})</span>
            </label>

            <form id="cartPromoForm" style="display:flex;gap:0.5rem">
              <input type="text" name="code" value="${escapeHtml(cart.promoCode || "")}" placeholder="Promo code (e.g. VELORA10)" aria-label="Promo code" style="flex:1;padding:0.65rem 0.85rem;border:1px solid var(--champagne)">
              <button type="submit" class="btn btn-outline btn-sm">Apply</button>
            </form>
            <div class="form-msg${cart.promoCode ? " is-success" : ""}" id="cartPromoMsg">${cart.promoCode ? (cart.bundleApplied ? `Code ${escapeHtml(cart.promoCode)} saved — 15% Bundle Privilege (higher discount) is currently active.` : `Code ${escapeHtml(cart.promoCode)} applied (10% off).`) : ""}</div>

            <div class="summary-row is-total"><span>Total</span><strong>${formatPrice(cart.total)}</strong></div>
            <div class="muted" style="font-size:0.82rem">You will earn <strong>${cart.loyaltyPoints} VELORA loyalty points</strong> on this order.</div>
            <button type="button" class="btn btn-primary" data-nav="checkout">Proceed to Checkout</button>
          </aside>
        </div>
      </div>
    </section>
  `;

  root.querySelectorAll("[data-cart-qty]").forEach(b => {
    b.addEventListener("click", async () => {
      const id = b.dataset.cartQty;
      const item = store.cart.items.find(x => String(x.id) === String(id));
      if (item) await updateCartItemQty(item.id, item.quantity + Number(b.dataset.delta));
      renderCart();
    });
  });

  root.querySelectorAll("[data-cart-remove]").forEach(b => {
    b.addEventListener("click", async () => {
      await removeCartItem(b.dataset.cartRemove);
      renderCart();
    });
  });

  root.querySelector("#cartGiftWrapCb")?.addEventListener("change", async e => {
    await toggleGiftWrap(e.target.checked);
    renderCart();
  });

  const promoForm = root.querySelector("#cartPromoForm");
  promoForm?.addEventListener("submit", async e => {
    e.preventDefault();
    const msg = root.querySelector("#cartPromoMsg");
    const code = promoForm.code.value.trim();
    const res = await applyPromoCode(code);
    if (!res.valid) {
      msg.className = "form-msg is-error";
      msg.textContent = res.error;
      showToast(res.error, true);
    } else {
      msg.className = "form-msg is-success";
      msg.textContent = code ? `Code ${code.toUpperCase()} applied.` : "Promo cleared.";
      showToast(msg.textContent);
      renderCart();
    }
  });
}

export function renderCheckout(navigate) {
  const root = document.getElementById("view-checkout");
  if (!root) return;

  if (lastConfirmedOrder && !store.cart.items.length) {
    const o = lastConfirmedOrder;
    root.innerHTML = `
      <section class="section-block">
        <div class="container">
          <div class="summary-box" style="max-width:700px;margin-inline:auto;padding:2.5rem;border-color:var(--gold)">
            <div class="kicker">Order Confirmation (Demo)</div>
            <h1 class="display-title" style="font-size:2rem">Thank you, ${escapeHtml(o.customerName)}</h1>
            <p class="muted">Your demo order has been recorded and your shopping bag has been cleared. No real payment was charged.</p>
            <div style="padding:1rem;background:var(--ivory-soft);border:1px solid var(--champagne);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem">
              <div>
                <div class="muted" style="font-size:0.76rem;text-transform:uppercase;letter-spacing:0.12em">Order Reference</div>
                <strong style="font-size:1.3rem;font-family:var(--font-display)" id="confirmedOrderNum">${escapeHtml(o.orderNumber)}</strong>
              </div>
              <button type="button" class="btn btn-gold btn-sm" id="trackThisOrderBtn">Track This Order</button>
            </div>
            <div class="summary-row"><span>Payment Mode</span><strong>${escapeHtml(o.paymentMode)} (${escapeHtml(o.paymentMethod)})</strong></div>
            <div class="summary-row"><span>Total Recorded</span><strong>${formatPrice(o.total)}</strong></div>
            <div class="summary-row"><span>Loyalty Points Earned</span><strong>${o.loyaltyPointsEarned} pts</strong></div>
            <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:0.5rem">
              <button type="button" class="btn btn-primary" data-nav="shop">Continue Shopping</button>
              <button type="button" class="btn btn-outline" data-nav="home">Return Home</button>
            </div>
          </div>
        </div>
      </section>
    `;
    root.querySelector("#trackThisOrderBtn")?.addEventListener("click", () => {
      const num = o.orderNumber;
      lastConfirmedOrder = null;
      navigate("help", { trackOrder: num });
    });
    return;
  }

  const cart = store.cart;
  if (!cart.items.length) {
    root.innerHTML = `
      <section class="section-block">
        <div class="container">
          <div class="empty-state">
            <h3>Nothing to check out yet</h3>
            <p class="muted">Add pieces to your bag before proceeding to checkout.</p>
            <button type="button" class="btn btn-primary" data-nav="shop">Browse Pieces</button>
          </div>
        </div>
      </section>
    `;
    return;
  }

  const savedDraft = JSON.parse(sessionStorage.getItem("velora_checkout_draft") || "{}");
  const draft = {
    name: savedDraft.name || store.user?.name || "",
    email: savedDraft.email || store.user?.email || "",
    line1: savedDraft.line1 || "",
    city: savedDraft.city || "",
    postal: savedDraft.postal || "",
    country: savedDraft.country || "Pakistan",
    shippingMethod: savedDraft.shippingMethod || "standard",
    paymentMethod: savedDraft.paymentMethod || "card"
  };

  function shipFee() {
    if (draft.shippingMethod === "express") return CONFIG.EXPRESS_SHIPPING_USD;
    return cart.shippingFee;
  }

  function finalTotal() {
    const baseAfterDiscount = Math.max(0, cart.subtotal - cart.bundleDiscount - cart.promoDiscount);
    return Number((baseAfterDiscount + cart.giftWrapFee + shipFee()).toFixed(2));
  }

  root.innerHTML = `
    <section class="section-block">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="kicker">Certainty Before You Pay</div>
            <h1 class="display-title" style="font-size:clamp(1.8rem,3vw,2.5rem)">Checkout</h1>
          </div>
        </div>

        <div class="demo-banner" role="note">
          <strong>DEMO CHECKOUT NOTICE:</strong> This standalone storefront demonstrates the full checkout and order-tracking workflow locally. No real credit card or payment is ever charged.
        </div>

        <div class="step-tabs" role="tablist">
          <button type="button" class="step-tab${checkoutStep === 1 ? " is-active" : ""}" data-step-tab="1">1. Information</button>
          <button type="button" class="step-tab${checkoutStep === 2 ? " is-active" : ""}" data-step-tab="2">2. Shipping</button>
          <button type="button" class="step-tab${checkoutStep === 3 ? " is-active" : ""}" data-step-tab="3">3. Payment (Demo)</button>
        </div>

        <div class="checkout-layout">
          <form id="checkoutForm" class="summary-box">
            <div ${checkoutStep !== 1 ? "hidden" : ""} id="stepPanel1" style="display:${checkoutStep === 1 ? "grid" : "none"};gap:1rem">
              <h2 style="font-family:var(--font-display);margin:0">Contact &amp; Delivery Address</h2>
              <div class="field"><label for="coName">Full Name</label><input id="coName" name="name" required value="${escapeHtml(draft.name)}" placeholder="Full recipient name"></div>
              <div class="field"><label for="coEmail">Email Address</label><input id="coEmail" name="email" type="email" required value="${escapeHtml(draft.email)}" placeholder="For order tracking updates"></div>
              <div class="field"><label for="coLine1">Street Address</label><input id="coLine1" name="line1" required value="${escapeHtml(draft.line1)}" placeholder="House / Street / Suite"></div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem">
                <div class="field"><label for="coCity">City</label><input id="coCity" name="city" required value="${escapeHtml(draft.city)}"></div>
                <div class="field"><label for="coPostal">Postal Code</label><input id="coPostal" name="postal" required value="${escapeHtml(draft.postal)}"></div>
              </div>
              <div class="field"><label for="coCountry">Country</label><input id="coCountry" name="country" required value="${escapeHtml(draft.country)}"></div>
              <button type="button" class="btn btn-primary" id="toStep2Btn">Continue to Shipping →</button>
            </div>

            <div ${checkoutStep !== 2 ? "hidden" : ""} id="stepPanel2" style="display:${checkoutStep === 2 ? "grid" : "none"};gap:1rem">
              <h2 style="font-family:var(--font-display);margin:0">Select Dispatch Speed</h2>
              <label class="summary-box" style="cursor:pointer">
                <span style="display:flex;justify-content:space-between">
                  <span><input type="radio" name="shippingMethod" value="standard" ${draft.shippingMethod === "standard" ? "checked" : ""}> <strong>Standard Atelier Courier</strong></span>
                  <strong>${cart.shippingFee === 0 ? "Complimentary" : formatPrice(CONFIG.STANDARD_SHIPPING_USD)}</strong>
                </span>
                <span class="muted" style="font-size:0.84rem">Complimentary on orders over ${formatPrice(CONFIG.FREE_SHIPPING_USD)}. 3–5 business days.</span>
              </label>
              <label class="summary-box" style="cursor:pointer">
                <span style="display:flex;justify-content:space-between">
                  <span><input type="radio" name="shippingMethod" value="express" ${draft.shippingMethod === "express" ? "checked" : ""}> <strong>Priority Air Express</strong></span>
                  <strong>${formatPrice(CONFIG.EXPRESS_SHIPPING_USD)}</strong>
                </span>
                <span class="muted" style="font-size:0.84rem">Insured garment-box courier. 1–2 business days.</span>
              </label>
              <div style="display:flex;gap:0.75rem">
                <button type="button" class="btn btn-outline" id="backTo1Btn">← Back</button>
                <button type="button" class="btn btn-primary" id="toStep3Btn" style="flex:1">Continue to Payment →</button>
              </div>
            </div>

            <div ${checkoutStep !== 3 ? "hidden" : ""} id="stepPanel3" style="display:${checkoutStep === 3 ? "grid" : "none"};gap:1rem">
              <h2 style="font-family:var(--font-display);margin:0">Payment Method (DEMO ONLY)</h2>
              <p class="muted" style="margin:0;font-size:0.86rem">Choose a demo payment method to generate your order confirmation and tracking number.</p>
              <label class="summary-box" style="cursor:pointer">
                <span><input type="radio" name="paymentMethod" value="card" ${draft.paymentMethod === "card" ? "checked" : ""}> <strong>Card (Demo Mode — No Charge)</strong></span>
              </label>
              <label class="summary-box" style="cursor:pointer">
                <span><input type="radio" name="paymentMethod" value="paypal" ${draft.paymentMethod === "paypal" ? "checked" : ""}> <strong>PayPal (Demo Mode)</strong></span>
              </label>
              <label class="summary-box" style="cursor:pointer">
                <span><input type="radio" name="paymentMethod" value="cod" ${draft.paymentMethod === "cod" ? "checked" : ""}> <strong>Cash on Delivery (Demo Mode)</strong></span>
              </label>
              <div class="form-msg" id="checkoutErrorMsg"></div>
              <div style="display:flex;gap:0.75rem">
                <button type="button" class="btn btn-outline" id="backTo2Btn">← Back</button>
                <button type="submit" class="btn btn-gold" id="placeOrderBtn" style="flex:1">Place Demo Order — ${formatPrice(finalTotal())}</button>
              </div>
            </div>
          </form>

          <aside class="summary-box">
            <h2 style="font-family:var(--font-display);margin:0;font-size:1.15rem">Bag Summary (${cart.itemCount})</h2>
            <div style="display:grid;gap:0.65rem">
              ${cart.items.map(it => `
                <div style="display:flex;justify-content:space-between;gap:0.6rem;font-size:0.88rem">
                  <span>${escapeHtml(it.name)} × ${it.quantity} <span class="muted">(${escapeHtml(it.size)})</span></span>
                  <strong>${formatPrice(it.unitPrice * it.quantity)}</strong>
                </div>
              `).join("")}
            </div>
            <hr style="border:0;border-top:1px solid var(--champagne);margin:0.25rem 0">
            <div class="summary-row"><span>Subtotal</span><span>${formatPrice(cart.subtotal)}</span></div>
            ${cart.bundleDiscount > 0 ? `<div class="summary-row" style="color:var(--gold)"><span>Bundle 15%</span><span>−${formatPrice(cart.bundleDiscount)}</span></div>` : ""}
            ${cart.promoDiscount > 0 ? `<div class="summary-row" style="color:var(--gold)"><span>Promo (${escapeHtml(cart.promoCode)})</span><span>−${formatPrice(cart.promoDiscount)}</span></div>` : ""}
            ${cart.giftWrapFee > 0 ? `<div class="summary-row"><span>Gift Wrap</span><span>${formatPrice(cart.giftWrapFee)}</span></div>` : ""}
            <div class="summary-row"><span>Shipping</span><span>${shipFee() === 0 ? "Complimentary" : formatPrice(shipFee())}</span></div>
            <div class="summary-row is-total"><span>Total</span><strong>${formatPrice(finalTotal())}</strong></div>
          </aside>
        </div>
      </div>
    </section>
  `;

  const form = root.querySelector("#checkoutForm");
  function saveDraft() {
    const data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      line1: form.line1.value.trim(),
      city: form.city.value.trim(),
      postal: form.postal.value.trim(),
      country: form.country.value.trim(),
      shippingMethod: form.shippingMethod.value || draft.shippingMethod,
      paymentMethod: form.paymentMethod.value || draft.paymentMethod
    };
    sessionStorage.setItem("velora_checkout_draft", JSON.stringify(data));
    return data;
  }

  root.querySelectorAll("[data-step-tab]").forEach(b => {
    b.addEventListener("click", () => {
      saveDraft();
      checkoutStep = Number(b.dataset.stepTab);
      renderCheckout(navigate);
    });
  });

  root.querySelector("#toStep2Btn")?.addEventListener("click", () => {
    const d = saveDraft();
    if (!d.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) || !d.line1 || !d.city || !d.country) {
      showToast("Please complete your name, valid email, and shipping address.", true);
      return;
    }
    checkoutStep = 2;
    renderCheckout(navigate);
  });

  root.querySelector("#backTo1Btn")?.addEventListener("click", () => { saveDraft(); checkoutStep = 1; renderCheckout(navigate); });
  root.querySelector("#toStep3Btn")?.addEventListener("click", () => { saveDraft(); checkoutStep = 3; renderCheckout(navigate); });
  root.querySelector("#backTo2Btn")?.addEventListener("click", () => { saveDraft(); checkoutStep = 2; renderCheckout(navigate); });

  form.querySelectorAll("input[name='shippingMethod']").forEach(r => {
    r.addEventListener("change", () => { saveDraft(); renderCheckout(navigate); });
  });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const d = saveDraft();
    const errEl = root.querySelector("#checkoutErrorMsg");
    if (!d.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) || !d.line1 || !d.city || !d.country) {
      errEl.className = "form-msg is-error";
      errEl.textContent = "Please return to Step 1 and complete all required fields.";
      return;
    }

    const payload = {
      customerName: d.name,
      customerEmail: d.email,
      shippingAddress: { line1: d.line1, city: d.city, postalCode: d.postal, country: d.country },
      shippingMethod: d.shippingMethod,
      paymentMethod: d.paymentMethod,
      currency: getCurrency(),
      items: cart.items,
      promoCode: cart.promoCode,
      giftWrap: cart.giftWrap
    };

    try {
      const res = await api.placeOrder(payload);
      lastConfirmedOrder = res.order;
    } catch {
      lastConfirmedOrder = {
        orderNumber: `VLR-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`,
        customerName: d.name,
        customerEmail: d.email,
        paymentMode: "DEMO",
        paymentMethod: d.paymentMethod,
        total: finalTotal(),
        loyaltyPointsEarned: Math.round(finalTotal()),
        status: "Confirmed (Demo Offline)",
        statusHistory: [{ step: "Order Recorded (Demo)", time: new Date().toISOString(), note: "Recorded locally in browser storage." }],
        items: cart.items
      };
    }

    saveLocalOrder(lastConfirmedOrder);
    await clearCartState();
    sessionStorage.removeItem("velora_checkout_draft");
    checkoutStep = 1;
    showToast(`Order ${lastConfirmedOrder.orderNumber} recorded!`);
    renderCheckout(navigate);
  });
}

export function resetConfirmedOrder() {
  lastConfirmedOrder = null;
}
