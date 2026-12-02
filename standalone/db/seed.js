const fs = require("fs");
const path = require("path");
const { initSchema, run, get, exec, closeDb } = require("./database");

const CATEGORIES = [
  {
    slug: "women",
    name: "Women",
    description: "Sculpted outerwear, mulberry silk dresses, and fine-gauge knitwear.",
    sort_order: 1,
    image: "assets/images/v3/p02-champagne-silk-slip-dress.webp"
  },
  {
    slug: "men",
    name: "Men",
    description: "Half-canvassed tailoring, cashmere overcoats, and Sea Island cotton.",
    sort_order: 2,
    image: "assets/images/v3/p06-shawl-lapel-evening-suit.jpg"
  },
  {
    slug: "perfume",
    name: "Perfume",
    description: "Extrait and Eau de Parfum compositions bottled in Grasse.",
    sort_order: 3,
    image: "assets/images/v3/p10-noir-oud-eau-de-parfum.jpg"
  },
  {
    slug: "watches",
    name: "Watches",
    description: "Automatic calibres, sapphire crystals, and slim dress proportions.",
    sort_order: 4,
    image: "assets/images/v3/p11-sovereign-gold-watch.jpg"
  },
  {
    slug: "shoes",
    name: "Shoes",
    description: "Hand-lasted Italian suede loafers, satin slingbacks, and calfskin boots.",
    sort_order: 5,
    image: "assets/images/v3/p09-blush-pointed-pumps.webp"
  },
  {
    slug: "bags",
    name: "Bags",
    description: "Full-grain Tuscan leather totes, shoulder bags, and cabin holdalls.",
    sort_order: 6,
    image: "assets/images/v3/p07-milano-leather-tote.jpg"
  },
  {
    slug: "jewelry",
    name: "Jewelry",
    description: "2.5-micron 18k gold vermeil over recycled sterling silver.",
    sort_order: 7,
    image: "assets/images/v3/p08-gold-bar-link-necklace.jpg"
  }
];

const SAMPLE_REVIEWS = [
  {
    author: "A. Lindqvist",
    rating: 5,
    fit: "True to size",
    quality: 5,
    title: "Exact drape and remarkable hand-feel",
    body: "The fit note was spot on. Arrived pressed in breathable garment cotton with zero guesswork."
  },
  {
    author: "S. Moreau",
    rating: 5,
    fit: "True to size",
    quality: 5,
    title: "Quiet luxury done properly",
    body: "Weight, stitching and lining feel two tiers above the price point. Already paired with the Milano tote."
  },
  {
    author: "K. Takahashi",
    rating: 4,
    fit: "Relaxed fit",
    quality: 5,
    title: "Thoughtful packaging and honest sizing",
    body: "Used the Fit Finder before ordering and the recommended size sits cleanly across the shoulders."
  }
];

function resolveProductsJsonPath() {
  const candidates = [
    path.resolve(__dirname, "../../data/products.json"),
    path.resolve(process.cwd(), "data/products.json"),
    path.resolve(process.cwd(), "../data/products.json")
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("Could not locate shared data/products.json");
}

async function seedDatabase({ force = false } = {}) {
  await initSchema();
  const existing = await get("SELECT COUNT(*) AS cnt FROM products");
  if (existing && existing.cnt >= 50 && !force) {
    return { skipped: true, products: existing.cnt };
  }

  const productsPath = resolveProductsJsonPath();
  const products = JSON.parse(fs.readFileSync(productsPath, "utf8"));

  await exec("BEGIN TRANSACTION;");
  try {
    await run("DELETE FROM product_variants");
    await run("DELETE FROM reviews");
    await run("DELETE FROM products");
    await run("DELETE FROM categories");

    for (const c of CATEGORIES) {
      await run(
        `INSERT INTO categories (slug, name, description, sort_order, image)
         VALUES (?, ?, ?, ?, ?)`,
        [c.slug, c.name, c.description, c.sort_order, c.image]
      );
    }

    for (const p of products) {
      await run(
        `INSERT INTO products (
          id, sku, slug, name, category, category_label, subcategory,
          price, was_price, discount_percent, badge, is_new, is_bestseller,
          is_private_sale, colors_json, sizes_json, total_stock, rating,
          review_count, fit_note, fit_confidence, image, hover_image,
          gallery_json, video_url, alt, image_source, description, details
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.id, p.sku, p.slug, p.name, p.category, p.categoryLabel, p.subcategory,
          p.price, p.wasPrice ?? null, p.discountPercent ?? 0, p.badge ?? null,
          p.isNew ? 1 : 0, p.isBestseller ? 1 : 0, p.isPrivateSale ? 1 : 0,
          JSON.stringify(p.colors), JSON.stringify(p.sizes), p.totalStock,
          p.rating, p.reviewCount, p.fitNote, p.fitConfidence, p.image,
          p.hoverImage, JSON.stringify(p.gallery), p.videoUrl ?? null,
          p.alt, p.imageSource, p.description, p.details
        ]
      );

      for (const v of p.variants) {
        await run(
          `INSERT INTO product_variants (product_id, sku, color, color_name, color_hex, size, stock)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [p.id, v.sku, v.color, v.colorName, v.colorHex, v.size, v.stock]
        );
      }

      // Seed 2 initial verified reviews for featured/first 12 products, 1 for others
      const revCount = p.id <= 12 ? 2 : 1;
      for (let i = 0; i < revCount; i++) {
        const sample = SAMPLE_REVIEWS[(p.id + i) % SAMPLE_REVIEWS.length];
        await run(
          `INSERT INTO reviews (product_id, author_name, rating, fit_rating, quality_rating, title, body, verified_purchase)
           VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
          [p.id, sample.author, sample.rating, sample.fit, sample.quality, sample.title, sample.body]
        );
      }
    }

    await run(
      `INSERT OR REPLACE INTO promo_codes (code, discount_percent, min_subtotal, active, description)
       VALUES ('VELORA10', 10, 0, 1, '10% welcome privilege across full-price and sale pieces')`
    );

    await exec("COMMIT;");
    return { skipped: false, products: products.length, categories: CATEGORIES.length };
  } catch (err) {
    await exec("ROLLBACK;");
    throw err;
  }
}

if (require.main === module) {
  seedDatabase({ force: true })
    .then(res => {
      console.log("Seed complete:", res);
      return closeDb();
    })
    .catch(err => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}

module.exports = { seedDatabase, CATEGORIES };
