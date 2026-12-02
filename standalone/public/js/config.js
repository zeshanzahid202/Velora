// VELORA Storefront Configuration
export const CONFIG = {
  FREE_SHIPPING_USD: 150,
  STANDARD_SHIPPING_USD: 15,
  EXPRESS_SHIPPING_USD: 28,
  GIFT_WRAP_USD: 8,
  BUNDLE_MIN_ITEMS: 3,
  BUNDLE_DISCOUNT_RATE: 0.15,
  PROMO_CODES: {
    VELORA10: { code: "VELORA10", discountPercent: 10, description: "10% welcome privilege" }
  },
  // Real fixed calendar end date (never an evergreen resetting timer)
  PRIVATE_SALE_END_ISO: "2026-12-31T23:59:59Z",
  // Toggle false to disable subtle live-activity popups (#21)
  LIVE_ACTIVITY_ENABLED: true,
  CURRENCIES: {
    USD: { code: "USD", symbol: "$", rate: 1, decimals: 2 },
    PKR: { code: "PKR", symbol: "Rs ", rate: 278, decimals: 0 },
    EUR: { code: "EUR", symbol: "€", rate: 0.92, decimals: 2 },
    GBP: { code: "GBP", symbol: "£", rate: 0.79, decimals: 2 }
  },
  TRENDING_SEARCHES: [
    "Cashmere Trench",
    "Silk Slip Dress",
    "Noir Oud",
    "Automatic Watch",
    "Milano Tote",
    "Evening Suit"
  ],
  MEGA_CATEGORIES: {
    women: {
      title: "Women",
      featureImg: "assets/images/editorial/editorial-women.jpg",
      featureCaption: "AW26 Atelier Tailoring & Silk",
      columns: [
        { heading: "Ready to Wear", items: ["Outerwear", "Dresses", "Knitwear", "Tailoring", "Sets"] },
        { heading: "Curated Edits", items: ["New Arrivals", "Bestsellers", "Private Sale"] },
        { heading: "Pair With", items: ["Bags", "Shoes", "Jewelry"] }
      ]
    },
    men: {
      title: "Men",
      featureImg: "assets/images/editorial/editorial-men.jpg",
      featureCaption: "Architectural Outerwear & Fine Knitwear",
      columns: [
        { heading: "Wardrobe", items: ["Tailoring", "Outerwear", "Knitwear", "Shirts", "Trousers"] },
        { heading: "Curated Edits", items: ["New Arrivals", "Bestsellers", "Private Sale"] },
        { heading: "Pair With", items: ["Watches", "Shoes", "Bags"] }
      ]
    }
  },
  FOOTER_SUBCATEGORIES: [
    { slug: "women", name: "Women", subs: ["Outerwear", "Dresses", "Knitwear", "Tailoring", "Sets"] },
    { slug: "men", name: "Men", subs: ["Tailoring", "Outerwear", "Knitwear", "Shirts", "Trousers"] },
    { slug: "perfume", name: "Perfume", subs: ["Eau de Parfum", "Extrait", "Cologne"] },
    { slug: "watches", name: "Watches", subs: ["Automatic", "Chronograph", "Dress", "GMT"] },
    { slug: "shoes", name: "Shoes", subs: ["Heels", "Loafers", "Flats", "Boots"] },
    { slug: "bags", name: "Bags", subs: ["Totes", "Shoulder Bags", "Crossbody", "Clutches", "Travel"] },
    { slug: "jewelry", name: "Jewelry", subs: ["Necklaces", "Bracelets", "Earrings", "Rings"] }
  ]
};
