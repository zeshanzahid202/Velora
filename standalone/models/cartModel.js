const { get, all, run, exec } = require("../db/database");

const FREE_SHIPPING_THRESHOLD = 150;
const STANDARD_SHIPPING_FEE = 15;
const GIFT_WRAP_FEE = 8;

async function ensureCart(sessionId) {
  let cart = await get("SELECT * FROM cart WHERE session_id = ?", [sessionId]);
  if (!cart) {
    await run("INSERT INTO cart (session_id) VALUES (?)", [sessionId]);
    cart = await get("SELECT * FROM cart WHERE session_id = ?", [sessionId]);
  }
  return cart;
}

function computeTotals(items, cartRow) {
  const itemCount = items.reduce((sum, it) => sum + it.quantity, 0);
  const subtotal = Number(items.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0).toFixed(2));
  const bundleApplied = itemCount >= 3;
  const bundleDiscount = bundleApplied ? Number((subtotal * 0.15).toFixed(2)) : 0;

  let promoDiscount = 0;
  if (!bundleApplied && cartRow.promo_code && cartRow.promo_percent > 0) {
    promoDiscount = Number((subtotal * (cartRow.promo_percent / 100)).toFixed(2));
  }

  const afterDiscount = Math.max(0, Number((subtotal - bundleDiscount - promoDiscount).toFixed(2)));
  const giftWrapOn = Boolean(cartRow.gift_wrap) && items.length > 0;
  const giftWrapFee = giftWrapOn ? GIFT_WRAP_FEE : 0;
  const shippingFee = !items.length || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const total = Number((afterDiscount + giftWrapFee + shippingFee).toFixed(2));
  const loyaltyPoints = Math.round(total * 1); // 1 point per $1 spent
  const freeShippingRemaining = Math.max(0, Number((FREE_SHIPPING_THRESHOLD - afterDiscount).toFixed(2)));

  return {
    itemCount,
    subtotal,
    bundleApplied,
    bundleDiscount,
    promoCode: cartRow.promo_code || null,
    promoDiscount,
    giftWrap: giftWrapOn,
    giftWrapFee,
    shippingFee,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    freeShippingRemaining,
    total,
    loyaltyPoints
  };
}

async function getCart(sessionId) {
  const cartRow = await ensureCart(sessionId);
  let promoPercent = 0;
  if (cartRow.promo_code) {
    const promo = await get("SELECT discount_percent FROM promo_codes WHERE code = ? AND active = 1", [cartRow.promo_code]);
    if (promo) promoPercent = promo.discount_percent;
  }

  const rows = await all(
    `SELECT ci.id, ci.product_id, ci.variant_sku, ci.color, ci.size, ci.quantity, ci.unit_price,
            p.name, p.slug, p.image, p.alt, p.category, p.category_label
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.cart_id = ?
     ORDER BY ci.id ASC`,
    [cartRow.id]
  );

  const items = rows.map(r => ({
    id: r.id,
    productId: r.product_id,
    variantSku: r.variant_sku,
    name: r.name,
    slug: r.slug,
    category: r.category,
    categoryLabel: r.category_label,
    image: r.image,
    alt: r.alt,
    color: r.color,
    size: r.size,
    quantity: r.quantity,
    unitPrice: r.unit_price,
    lineTotal: Number((r.unit_price * r.quantity).toFixed(2))
  }));

  const summary = computeTotals(items, { ...cartRow, promo_percent: promoPercent });
  return { sessionId, items, ...summary };
}

async function addItem(sessionId, { productId, color, size, quantity = 1 }) {
  const product = await get("SELECT * FROM products WHERE id = ?", [productId]);
  if (!product) throw new Error("Product not found");

  const qty = Math.max(1, parseInt(quantity, 10) || 1);
  const colors = JSON.parse(product.colors_json);
  const sizes = JSON.parse(product.sizes_json);
  const chosenColor = color || (colors[0] && colors[0].code) || "ivory";
  const chosenSize = size || sizes[0] || "One Size";

  const variant = await get(
    "SELECT * FROM product_variants WHERE product_id = ? AND color = ? AND size = ?",
    [product.id, chosenColor, chosenSize]
  );
  const variantSku = variant ? variant.sku : `${product.sku}-${chosenColor.toUpperCase()}-${chosenSize}`;

  const cartRow = await ensureCart(sessionId);
  const existing = await get(
    "SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ? AND color = ? AND size = ?",
    [cartRow.id, product.id, chosenColor, chosenSize]
  );

  if (existing) {
    await run("UPDATE cart_items SET quantity = quantity + ? WHERE id = ?", [qty, existing.id]);
  } else {
    await run(
      `INSERT INTO cart_items (cart_id, product_id, variant_sku, color, size, quantity, unit_price)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [cartRow.id, product.id, variantSku, chosenColor, chosenSize, qty, product.price]
    );
  }
  await run("UPDATE cart SET updated_at = datetime('now') WHERE id = ?", [cartRow.id]);
  return getCart(sessionId);
}

async function updateItemQty(sessionId, itemId, quantity) {
  const cartRow = await ensureCart(sessionId);
  const qty = parseInt(quantity, 10);
  if (Number.isNaN(qty) || qty <= 0) {
    await run("DELETE FROM cart_items WHERE id = ? AND cart_id = ?", [itemId, cartRow.id]);
  } else {
    await run("UPDATE cart_items SET quantity = ? WHERE id = ? AND cart_id = ?", [qty, itemId, cartRow.id]);
  }
  return getCart(sessionId);
}

async function removeItem(sessionId, itemId) {
  const cartRow = await ensureCart(sessionId);
  await run("DELETE FROM cart_items WHERE id = ? AND cart_id = ?", [itemId, cartRow.id]);
  return getCart(sessionId);
}

async function setPromoCode(sessionId, code) {
  const cartRow = await ensureCart(sessionId);
  if (!code) {
    await run("UPDATE cart SET promo_code = NULL WHERE id = ?", [cartRow.id]);
    return { valid: true, cleared: true, cart: await getCart(sessionId) };
  }
  const clean = String(code).trim().toUpperCase();
  const promo = await get("SELECT * FROM promo_codes WHERE UPPER(code) = ? AND active = 1", [clean]);
  if (!promo) {
    return { valid: false, error: "Invalid or expired promo code.", cart: await getCart(sessionId) };
  }
  await run("UPDATE cart SET promo_code = ? WHERE id = ?", [promo.code, cartRow.id]);
  return { valid: true, promo, cart: await getCart(sessionId) };
}

async function setGiftWrap(sessionId, enabled) {
  const cartRow = await ensureCart(sessionId);
  await run("UPDATE cart SET gift_wrap = ? WHERE id = ?", [enabled ? 1 : 0, cartRow.id]);
  return getCart(sessionId);
}

async function clearCart(sessionId) {
  const cartRow = await ensureCart(sessionId);
  await exec("BEGIN TRANSACTION;");
  try {
    await run("DELETE FROM cart_items WHERE cart_id = ?", [cartRow.id]);
    await run("UPDATE cart SET promo_code = NULL, gift_wrap = 0 WHERE id = ?", [cartRow.id]);
    await exec("COMMIT;");
  } catch (err) {
    await exec("ROLLBACK;");
    throw err;
  }
  return getCart(sessionId);
}

module.exports = {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  GIFT_WRAP_FEE,
  getCart,
  addItem,
  updateItemQty,
  removeItem,
  setPromoCode,
  setGiftWrap,
  clearCart
};
