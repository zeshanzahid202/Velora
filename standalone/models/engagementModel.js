const { get, all, run } = require("../db/database");

async function getWishlist(sessionId) {
  const rows = await all(
    `SELECT w.id, w.product_id, w.created_at, p.name, p.slug, p.price, p.was_price, p.image, p.alt, p.category_label
     FROM wishlist w
     JOIN products p ON p.id = w.product_id
     WHERE w.session_id = ?
     ORDER BY w.id DESC`,
    [sessionId]
  );
  return rows.map(r => ({
    id: r.id,
    productId: r.product_id,
    name: r.name,
    slug: r.slug,
    price: r.price,
    wasPrice: r.was_price,
    image: r.image,
    alt: r.alt,
    categoryLabel: r.category_label,
    createdAt: r.created_at
  }));
}

async function toggleWishlist(sessionId, productId, userId = null) {
  const existing = await get(
    "SELECT id FROM wishlist WHERE session_id = ? AND product_id = ?",
    [sessionId, productId]
  );
  if (existing) {
    await run("DELETE FROM wishlist WHERE id = ?", [existing.id]);
    return { saved: false, items: await getWishlist(sessionId) };
  }
  await run(
    "INSERT INTO wishlist (session_id, user_id, product_id) VALUES (?, ?, ?)",
    [sessionId, userId, productId]
  );
  return { saved: true, items: await getWishlist(sessionId) };
}

async function subscribeNewsletter(email) {
  const clean = String(email).trim().toLowerCase();
  const existing = await get("SELECT id FROM newsletter WHERE email = ?", [clean]);
  if (existing) return { alreadySubscribed: true, email: clean };
  await run("INSERT INTO newsletter (email) VALUES (?)", [clean]);
  return { alreadySubscribed: false, email: clean };
}

async function createBackInStock({ productId, variantSku = "", color = "", size = "", email }) {
  const clean = String(email).trim().toLowerCase();
  const res = await run(
    `INSERT INTO back_in_stock (product_id, variant_sku, color, size, email)
     VALUES (?, ?, ?, ?, ?)`,
    [productId, variantSku, color, size, clean]
  );
  return get("SELECT * FROM back_in_stock WHERE id = ?", [res.lastID]);
}

async function validatePromoCode(code) {
  const clean = String(code || "").trim().toUpperCase();
  const promo = await get("SELECT * FROM promo_codes WHERE UPPER(code) = ? AND active = 1", [clean]);
  return promo || null;
}

module.exports = {
  getWishlist,
  toggleWishlist,
  subscribeNewsletter,
  createBackInStock,
  validatePromoCode
};
