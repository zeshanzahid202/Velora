const crypto = require("crypto");
const { get, all, run, exec } = require("../db/database");
const { getCart, FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE, GIFT_WRAP_FEE } = require("./cartModel");

const EXPRESS_SHIPPING_FEE = 28;

function generateOrderNumber() {
  const d = new Date();
  const datePart = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `VLR-${datePart}-${rand}`;
}

async function createOrder({
  sessionId,
  userId = null,
  customerName,
  customerEmail,
  shippingAddress,
  shippingMethod = "standard",
  paymentMethod = "card",
  currency = "USD",
  clientItems = null,
  promoCode = null,
  giftWrap = false
}) {
  const serverCart = await getCart(sessionId);
  let items = serverCart.items;

  // Support syncing client cart items cleanly if server cart was empty on first request
  if (!items.length && Array.isArray(clientItems) && clientItems.length) {
    items = [];
    for (const ci of clientItems) {
      const prod = await get("SELECT * FROM products WHERE id = ?", [ci.productId]);
      if (!prod) continue;
      const qty = Math.max(1, parseInt(ci.quantity, 10) || 1);
      items.push({
        productId: prod.id,
        productName: prod.name,
        variantSku: ci.variantSku || prod.sku,
        color: ci.color || "ivory",
        size: ci.size || "One Size",
        quantity: qty,
        unitPrice: prod.price,
        lineTotal: Number((prod.price * qty).toFixed(2))
      });
    }
  } else {
    items = items.map(it => ({
      productId: it.productId,
      productName: it.name,
      variantSku: it.variantSku,
      color: it.color,
      size: it.size,
      quantity: it.quantity,
      unitPrice: it.unitPrice,
      lineTotal: it.lineTotal
    }));
  }

  if (!items.length) {
    throw new Error("Cannot place an order with an empty bag.");
  }

  const itemCount = items.reduce((s, it) => s + it.quantity, 0);
  const subtotal = Number(items.reduce((s, it) => s + it.lineTotal, 0).toFixed(2));
  const bundleApplied = itemCount >= 3;
  const bundleDiscount = bundleApplied ? Number((subtotal * 0.15).toFixed(2)) : 0;

  let discountAmount = 0;
  let appliedPromo = null;
  const effectivePromo = promoCode || serverCart.promoCode;
  if (!bundleApplied && effectivePromo) {
    const promo = await get("SELECT * FROM promo_codes WHERE UPPER(code) = ? AND active = 1", [String(effectivePromo).trim().toUpperCase()]);
    if (promo) {
      appliedPromo = promo.code;
      discountAmount = Number((subtotal * (promo.discount_percent / 100)).toFixed(2));
    }
  }

  const afterDiscount = Math.max(0, Number((subtotal - bundleDiscount - discountAmount).toFixed(2)));
  const useGiftWrap = Boolean(giftWrap || serverCart.giftWrap);
  const giftWrapFee = useGiftWrap ? GIFT_WRAP_FEE : 0;
  const shippingFee = shippingMethod === "express"
    ? EXPRESS_SHIPPING_FEE
    : (afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE);
  const total = Number((afterDiscount + giftWrapFee + shippingFee).toFixed(2));
  const loyaltyPointsEarned = Math.round(total);

  const orderNumber = generateOrderNumber();
  const nowIso = new Date().toISOString();
  const statusHistory = [
    { step: "Order Recorded (Demo)", time: nowIso, note: "Order logged locally in DEMO mode — no real payment was charged." },
    { step: "Atelier Preparation", time: nowIso, note: "Garments assigned for quality inspection and garment-bag packing." }
  ];

  await exec("BEGIN TRANSACTION;");
  try {
    const orderRes = await run(
      `INSERT INTO orders (
        order_number, user_id, session_id, customer_name, customer_email,
        shipping_address_json, shipping_method, payment_method, payment_mode,
        currency, subtotal, bundle_discount, discount_amount, gift_wrap_fee,
        shipping_fee, total, promo_code, loyalty_points_earned, status, status_history_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'DEMO', ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed (Demo)', ?)`,
      [
        orderNumber, userId, sessionId, customerName.trim(), customerEmail.trim(),
        JSON.stringify(shippingAddress), shippingMethod, paymentMethod, currency,
        subtotal, bundleDiscount, discountAmount, giftWrapFee, shippingFee, total,
        appliedPromo, loyaltyPointsEarned, JSON.stringify(statusHistory)
      ]
    );

    for (const it of items) {
      await run(
        `INSERT INTO order_items (order_id, product_id, product_name, variant_sku, color, size, quantity, unit_price, line_total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [orderRes.lastID, it.productId, it.productName, it.variantSku, it.color, it.size, it.quantity, it.unitPrice, it.lineTotal]
      );
      await run(
        `UPDATE product_variants SET stock = MAX(0, stock - ?) WHERE product_id = ? AND color = ? AND size = ?`,
        [it.quantity, it.productId, it.color, it.size]
      );
    }

    if (userId) {
      await run("UPDATE users SET loyalty_points = loyalty_points + ? WHERE id = ?", [loyaltyPointsEarned, userId]);
    }

    // Clear server cart only after order succeeds
    const cartRow = await get("SELECT id FROM cart WHERE session_id = ?", [sessionId]);
    if (cartRow) {
      await run("DELETE FROM cart_items WHERE cart_id = ?", [cartRow.id]);
      await run("UPDATE cart SET promo_code = NULL, gift_wrap = 0 WHERE id = ?", [cartRow.id]);
    }

    await exec("COMMIT;");
    return getOrderByNumber(orderNumber);
  } catch (err) {
    await exec("ROLLBACK;");
    throw err;
  }
}

async function getOrderByNumber(orderNumber) {
  const order = await get("SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?)", [String(orderNumber).trim()]);
  if (!order) return null;
  const items = await all("SELECT * FROM order_items WHERE order_id = ?", [order.id]);
  return {
    id: order.id,
    orderNumber: order.order_number,
    customerName: order.customer_name,
    customerEmail: order.customer_email,
    shippingAddress: JSON.parse(order.shipping_address_json),
    shippingMethod: order.shipping_method,
    paymentMethod: order.payment_method,
    paymentMode: order.payment_mode,
    currency: order.currency,
    subtotal: order.subtotal,
    bundleDiscount: order.bundle_discount,
    discountAmount: order.discount_amount,
    giftWrapFee: order.gift_wrap_fee,
    shippingFee: order.shipping_fee,
    total: order.total,
    promoCode: order.promo_code,
    loyaltyPointsEarned: order.loyalty_points_earned,
    status: order.status,
    statusHistory: JSON.parse(order.status_history_json),
    createdAt: order.created_at,
    items
  };
}

async function listOrdersByUser(userId) {
  const rows = await all("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC", [userId]);
  const results = [];
  for (const r of rows) {
    const items = await all("SELECT * FROM order_items WHERE order_id = ?", [r.id]);
    results.push({
      id: r.id,
      orderNumber: r.order_number,
      total: r.total,
      currency: r.currency,
      status: r.status,
      paymentMode: r.payment_mode,
      loyaltyPointsEarned: r.loyalty_points_earned,
      createdAt: r.created_at,
      items
    });
  }
  return results;
}

async function listAllOrders() {
  const rows = await all("SELECT * FROM orders ORDER BY id DESC LIMIT 100");
  return rows.map(r => ({
    id: r.id,
    orderNumber: r.order_number,
    customerName: r.customer_name,
    customerEmail: r.customer_email,
    total: r.total,
    currency: r.currency,
    paymentMode: r.payment_mode,
    status: r.status,
    createdAt: r.created_at
  }));
}

module.exports = {
  createOrder,
  getOrderByNumber,
  listOrdersByUser,
  listAllOrders
};
