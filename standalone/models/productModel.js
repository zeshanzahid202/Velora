const { all, get, run, exec } = require("../db/database");

function mapProductRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    name: row.name,
    category: row.category,
    categoryLabel: row.category_label,
    subcategory: row.subcategory,
    price: row.price,
    wasPrice: row.was_price,
    discountPercent: row.discount_percent,
    badge: row.badge,
    isNew: Boolean(row.is_new),
    isBestseller: Boolean(row.is_bestseller),
    isPrivateSale: Boolean(row.is_private_sale),
    colors: JSON.parse(row.colors_json),
    sizes: JSON.parse(row.sizes_json),
    totalStock: row.total_stock,
    rating: row.rating,
    reviewCount: row.review_count,
    fitNote: row.fit_note,
    fitConfidence: row.fit_confidence,
    image: row.image,
    hoverImage: row.hover_image,
    gallery: JSON.parse(row.gallery_json),
    videoUrl: row.video_url,
    alt: row.alt,
    imageSource: row.image_source,
    description: row.description,
    details: row.details
  };
}

async function attachVariants(products) {
  if (!products.length) return products;
  const ids = products.map(p => p.id);
  const placeholders = ids.map(() => "?").join(",");
  const variants = await all(
    `SELECT product_id, sku, color, color_name, color_hex, size, stock
     FROM product_variants
     WHERE product_id IN (${placeholders})
     ORDER BY id ASC`,
    ids
  );
  const byProd = new Map();
  for (const v of variants) {
    if (!byProd.has(v.product_id)) byProd.set(v.product_id, []);
    byProd.get(v.product_id).push({
      sku: v.sku,
      color: v.color,
      colorName: v.color_name,
      colorHex: v.color_hex,
      size: v.size,
      stock: v.stock
    });
  }
  return products.map(p => ({ ...p, variants: byProd.get(p.id) || [] }));
}

async function listProducts(filters = {}) {
  const {
    category,
    subcategory,
    color,
    size,
    minPrice,
    maxPrice,
    search,
    sale,
    isNew,
    bestseller,
    sort = "featured",
    page = 1,
    limit = 16
  } = filters;

  const where = [];
  const params = [];

  if (category && category !== "all") {
    where.push("p.category = ?");
    params.push(category);
  }
  if (subcategory) {
    where.push("LOWER(p.subcategory) = LOWER(?)");
    params.push(subcategory);
  }
  if (minPrice !== undefined && minPrice !== "" && !Number.isNaN(Number(minPrice))) {
    where.push("p.price >= ?");
    params.push(Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== "" && !Number.isNaN(Number(maxPrice))) {
    where.push("p.price <= ?");
    params.push(Number(maxPrice));
  }
  if (sale === "true" || sale === true) {
    where.push("p.is_private_sale = 1");
  }
  if (isNew === "true" || isNew === true) {
    where.push("p.is_new = 1");
  }
  if (bestseller === "true" || bestseller === true) {
    where.push("p.is_bestseller = 1");
  }
  if (search && search.trim()) {
    const q = `%${search.trim().toLowerCase()}%`;
    where.push("(LOWER(p.name) LIKE ? OR LOWER(p.category_label) LIKE ? OR LOWER(p.description) LIKE ? OR LOWER(p.subcategory) LIKE ?)");
    params.push(q, q, q, q);
  }
  if (color && color !== "all") {
    where.push("EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.color = ?)");
    params.push(color);
  }
  if (size && size !== "all") {
    where.push("EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.size = ? AND pv.stock > 0)");
    params.push(size);
  }

  const whereClause = where.length ? `WHERE ${where.join(" AND ")}` : "";

  let orderBy = "p.is_bestseller DESC, p.id ASC";
  if (sort === "price-asc") orderBy = "p.price ASC, p.id ASC";
  else if (sort === "price-desc") orderBy = "p.price DESC, p.id ASC";
  else if (sort === "newest") orderBy = "p.is_new DESC, p.id DESC";
  else if (sort === "rating") orderBy = "p.rating DESC, p.review_count DESC";

  const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 16));
  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const offset = (safePage - 1) * safeLimit;

  const countRow = await get(`SELECT COUNT(*) AS total FROM products p ${whereClause}`, params);
  const total = countRow ? countRow.total : 0;

  const rows = await all(
    `SELECT p.* FROM products p ${whereClause} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
    [...params, safeLimit, offset]
  );

  const items = await attachVariants(rows.map(mapProductRow));
  return {
    items,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit))
  };
}

async function getProductByIdOrSlug(idOrSlug) {
  const isNumeric = /^\d+$/.test(String(idOrSlug));
  const row = isNumeric
    ? await get("SELECT * FROM products WHERE id = ?", [Number(idOrSlug)])
    : await get("SELECT * FROM products WHERE slug = ?", [String(idOrSlug)]);
  if (!row) return null;
  const [product] = await attachVariants([mapProductRow(row)]);
  const reviews = await getReviewsByProduct(product.id);
  const relatedRows = await all(
    `SELECT * FROM products WHERE id != ? AND (category = ? OR is_bestseller = 1)
     ORDER BY CASE WHEN category = ? THEN 0 ELSE 1 END, rating DESC LIMIT 4`,
    [product.id, product.category, product.category]
  );
  const related = await attachVariants(relatedRows.map(mapProductRow));
  return { ...product, reviewsList: reviews, related };
}

async function listCategories() {
  return all(
    `SELECT c.*, COUNT(p.id) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category = c.slug
     GROUP BY c.id
     ORDER BY c.sort_order ASC`
  );
}

async function getReviewsByProduct(productId) {
  return all(
    `SELECT id, product_id, author_name, rating, fit_rating, quality_rating, title, body, verified_purchase, created_at
     FROM reviews WHERE product_id = ? ORDER BY id DESC`,
    [productId]
  );
}

async function createReview({ productId, authorName, rating, fitRating, qualityRating, title, body }) {
  const safeRating = Math.min(5, Math.max(1, parseInt(rating, 10) || 5));
  const safeQuality = Math.min(5, Math.max(1, parseInt(qualityRating, 10) || 5));
  await exec("BEGIN TRANSACTION;");
  try {
    const res = await run(
      `INSERT INTO reviews (product_id, author_name, rating, fit_rating, quality_rating, title, body, verified_purchase)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [productId, authorName.trim(), safeRating, fitRating || "True to size", safeQuality, title.trim(), body.trim()]
    );
    const stats = await get(
      "SELECT COUNT(*) AS cnt, AVG(rating) AS avg_rating FROM reviews WHERE product_id = ?",
      [productId]
    );
    if (stats) {
      await run(
        "UPDATE products SET review_count = ?, rating = ROUND(?, 1) WHERE id = ?",
        [stats.cnt, stats.avg_rating, productId]
      );
    }
    await exec("COMMIT;");
    return get("SELECT * FROM reviews WHERE id = ?", [res.lastID]);
  } catch (err) {
    await exec("ROLLBACK;");
    throw err;
  }
}

async function listLatestReviews(limit = 6) {
  return all(
    `SELECT r.*, p.name AS product_name, p.slug AS product_slug, p.image AS product_image
     FROM reviews r
     JOIN products p ON p.id = r.product_id
     ORDER BY r.id DESC LIMIT ?`,
    [limit]
  );
}

module.exports = {
  listProducts,
  getProductByIdOrSlug,
  listCategories,
  getReviewsByProduct,
  createReview,
  listLatestReviews
};
