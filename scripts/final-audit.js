#!/usr/bin/env node
/**
 * VELORA Final Code Audit Script (Part 3B)
 * Run: node scripts/final-audit.js
 * Outputs: VELORA-FINAL/AUDIT-REPORT.md
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const EXCLUDE_DIRS = new Set(["node_modules", ".previous", ".git", "scripts"]);

function walkFiles(dir, exts = null) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (EXCLUDE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, exts));
    } else if (!exts || exts.has(path.extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

const checks = [];
function addCheck(id, title, passed, detail, failures = []) {
  checks.push({ id, title, status: passed ? "PASS" : "FAIL", detail, failures });
}

// 1. Required files exist
const requiredPaths = [
  "standalone/public/index.html",
  "standalone/public/css/tokens.css",
  "standalone/public/css/layout.css",
  "standalone/public/js/app.js",
  "standalone/server.js",
  "standalone/package.json",
  "package.json",
  "data/products.json",
  "data/products.csv",
  "README.md",
  "PAGES.md",
  "CHANGELOG.md",
  "wordpress/velora/style.css",
  "wordpress/velora/functions.php",
  "wordpress/velora/header.php",
  "wordpress/velora/footer.php",
  "wordpress/velora/front-page.php",
  "wordpress/velora-woocommerce-products.csv",
  "shopify/velora/layout/theme.liquid",
  "shopify/velora/config/settings_schema.json",
  "shopify/velora-shopify-products.csv"
];
const missingReq = requiredPaths.filter(rel => !fs.existsSync(path.join(ROOT, rel)));
addCheck(
  1,
  "Required deliverables & 3-codebase files exist",
  missingReq.length === 0,
  `Checked ${requiredPaths.length} required paths`,
  missingReq.map(m => `Missing: ${m}`)
);

// 2. products.json valid JSON & 50 products with exact category counts
let products = [];
let jsonParseOk = true;
try {
  products = JSON.parse(fs.readFileSync(path.join(ROOT, "data/products.json"), "utf8"));
} catch (err) {
  jsonParseOk = false;
}
const expectedCats = { women: 12, men: 10, perfume: 6, watches: 6, shoes: 6, bags: 5, jewelry: 5 };
const catCounts = {};
for (const p of products) catCounts[p.category] = (catCounts[p.category] || 0) + 1;
const catErrors = Object.entries(expectedCats)
  .filter(([k, v]) => catCounts[k] !== v)
  .map(([k, v]) => `Category ${k}: expected ${v}, found ${catCounts[k] || 0}`);
addCheck(
  2,
  "data/products.json valid JSON with 50 products across 7 categories",
  jsonParseOk && products.length === 50 && catErrors.length === 0,
  `Total=${products.length}; counts=${JSON.stringify(catCounts)}`,
  catErrors
);

// 3. Every product has required fields (non-empty)
const fieldFailures = [];
for (const p of products) {
  for (const f of ["id", "name", "price", "category", "image", "alt", "description", "colors", "sizes", "variants"]) {
    const val = p[f];
    if (val === undefined || val === null || val === "" || (Array.isArray(val) && val.length === 0)) {
      fieldFailures.push(`Product #${p.id} (${p.name}) missing or empty field: ${f}`);
    }
  }
}
addCheck(
  3,
  "All 50 products contain non-empty id/name/price/category/image/alt/variants",
  fieldFailures.length === 0,
  `Checked ${products.length} products`,
  fieldFailures
);

// 4. Sale discount percentage matches wasPrice & price (<= 1% diff)
const discountFailures = [];
let saleCount = 0;
for (const p of products) {
  if (p.wasPrice && p.wasPrice > p.price) {
    saleCount++;
    const actualPct = ((p.wasPrice - p.price) / p.wasPrice) * 100;
    const badgeNum = parseFloat(String(p.badge || "").replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(badgeNum) || Math.abs(actualPct - badgeNum) > 1) {
      discountFailures.push(`Product #${p.id} (${p.name}): badge="${p.badge}" vs calc=${actualPct.toFixed(2)}%`);
    }
  }
}
addCheck(
  4,
  "Sale badge percentage matches real wasPrice/price discount (<=1% tolerance)",
  discountFailures.length === 0,
  `Verified ${saleCount} sale products`,
  discountFailures
);

// 5. Forbidden copy scan across built .html/.js/.php/.liquid files
const codeExts = new Set([".html", ".js", ".php", ".liquid"]);
const codeFiles = [
  ...walkFiles(path.join(ROOT, "standalone"), codeExts),
  ...walkFiles(path.join(ROOT, "wordpress"), codeExts),
  ...walkFiles(path.join(ROOT, "shopify"), codeExts)
];
const forbiddenTerms = ["buy this theme", "selling machine", "$59", "lorem ipsum"];
const copyFailures = [];
for (const file of codeFiles) {
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, idx) => {
    const lower = line.toLowerCase();
    for (const term of forbiddenTerms) {
      if (lower.includes(term)) {
        copyFailures.push(`${path.relative(ROOT, file)}:${idx + 1} contains "${term}"`);
      }
    }
  });
}
addCheck(
  5,
  "Forbidden copy scan (buy this theme / selling machine / $59 / lorem ipsum)",
  copyFailures.length === 0,
  `Scanned ${codeFiles.length} code files across standalone, wordpress, shopify`,
  copyFailures
);

// 6. Forbidden colours scan + locked palette presence
const styleFiles = [
  ...walkFiles(path.join(ROOT, "standalone/public"), new Set([".css", ".html"])),
  ...walkFiles(path.join(ROOT, "wordpress"), new Set([".css", ".php"])),
  ...walkFiles(path.join(ROOT, "shopify"), new Set([".css", ".liquid", ".json"]))
];
const colorFailures = [];
let foundIvory = false;
let foundInk = false;
let foundGold = false;
const forbiddenHexRe = /#00[0-9a-f]{4}\b|#047857\b|#0d9488\b|#14b8a6\b|#10b981\b/i;

for (const file of styleFiles) {
  const txt = fs.readFileSync(file, "utf8");
  if (/#FAF7F2/i.test(txt)) foundIvory = true;
  if (/#131109/i.test(txt)) foundInk = true;
  if (/#A9853F/i.test(txt)) foundGold = true;
  const lines = txt.split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (/\bemerald\b|\bteal\b/i.test(line)) {
      colorFailures.push(`${path.relative(ROOT, file)}:${idx + 1} mentions emerald/teal`);
    }
    if (forbiddenHexRe.test(line)) {
      colorFailures.push(`${path.relative(ROOT, file)}:${idx + 1} uses forbidden teal/emerald hex`);
    }
  });
}
if (!foundIvory || !foundInk || !foundGold) {
  colorFailures.push(`Missing locked hex tokens: Ivory=${foundIvory}, Ink=${foundInk}, Gold=${foundGold}`);
}
addCheck(
  6,
  "Locked Ivory palette (#FAF7F2, #131109, #A9853F) & zero emerald/teal colours",
  colorFailures.length === 0,
  `Scanned ${styleFiles.length} style/template files`,
  colorFailures
);

// 7. Inline <style>/<script> check in standalone HTML
const htmlFiles = walkFiles(path.join(ROOT, "standalone/public"), new Set([".html"]));
const inlineFailures = [];
for (const file of htmlFiles) {
  const txt = fs.readFileSync(file, "utf8");
  const inlineStyleBlocks = [...txt.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)];
  for (const m of inlineStyleBlocks) {
    if (m[1].trim().length > 0) inlineFailures.push(`${path.relative(ROOT, file)} contains inline <style> block`);
  }
  const inlineScriptBlocks = [...txt.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  for (const m of inlineScriptBlocks) {
    const attrs = m[1] || "";
    if (!/src=/i.test(attrs) && !/application\/ld\+json/i.test(attrs) && m[2].trim().length > 0) {
      inlineFailures.push(`${path.relative(ROOT, file)} contains inline <script> block`);
    }
  }
}
addCheck(
  7,
  "Zero inline <style> or executable <script> blocks in standalone HTML",
  inlineFailures.length === 0,
  `Checked ${htmlFiles.length} HTML file(s)`,
  inlineFailures
);

// 8. Secret scan across all code files (excluding .env.example)
const secretPatterns = [
  { name: "hardcoded password =", re: /password\s*=\s*["'][^"']{3,}["']/i },
  { name: "hardcoded api_key =", re: /api_key\s*[:=]\s*["'][^"']{4,}["']/i },
  { name: "Stripe live key sk_live", re: /sk_live_[0-9a-zA-Z]+/ },
  { name: "AWS key AKIA", re: /AKIA[0-9A-Z]{16}/ }
];
const secretFailures = [];
for (const file of codeFiles) {
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (const sp of secretPatterns) {
      if (sp.re.test(line)) {
        secretFailures.push(`${path.relative(ROOT, file)}:${idx + 1} matched ${sp.name}`);
      }
    }
  });
}
addCheck(
  8,
  "Zero hard-coded secrets, passwords, API keys, or cloud credentials",
  secretFailures.length === 0,
  `Scanned ${codeFiles.length} files`,
  secretFailures
);

// 9. Validate every JSON file + Shopify Liquid {% schema %} JSON block
const jsonFiles = [
  ...walkFiles(path.join(ROOT, "data"), new Set([".json"])),
  ...walkFiles(path.join(ROOT, "standalone"), new Set([".json"])),
  ...walkFiles(path.join(ROOT, "shopify"), new Set([".json"]))
];
const jsonFailures = [];
for (const file of jsonFiles) {
  try {
    JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    jsonFailures.push(`${path.relative(ROOT, file)}: ${err.message}`);
  }
}
const liquidFiles = walkFiles(path.join(ROOT, "shopify"), new Set([".liquid"]));
let schemaCount = 0;
for (const file of liquidFiles) {
  const txt = fs.readFileSync(file, "utf8");
  const m = txt.match(/\{%\s*schema\s*%\}([\s\S]*?)\{%\s*endschema\s*%\}/);
  if (m) {
    schemaCount++;
    try {
      JSON.parse(m[1]);
    } catch (err) {
      jsonFailures.push(`${path.relative(ROOT, file)} schema: ${err.message}`);
    }
  }
}
addCheck(
  9,
  "All JSON files and Shopify Liquid {% schema %} blocks parse cleanly",
  jsonFailures.length === 0,
  `Validated ${jsonFiles.length} JSON files and ${schemaCount} Liquid schemas`,
  jsonFailures
);

// 10. Product image file integrity check across all 3 builds
const imageFailures = [];
for (const p of products) {
  for (const imgRel of [p.image, p.hoverImage]) {
    if (!imgRel || /placeholder/i.test(imgRel)) {
      imageFailures.push(`Product #${p.id}: invalid image path "${imgRel}"`);
      continue;
    }
    const standaloneImg = path.join(ROOT, "standalone/public", imgRel);
    const wpImg = path.join(ROOT, "wordpress/velora/assets/images", imgRel.replace(/^assets\/images\//, ""));
    const shopifyImg = path.join(ROOT, "shopify/velora/assets", path.basename(imgRel));
    if (!fs.existsSync(standaloneImg) || fs.statSync(standaloneImg).size < 1000) {
      imageFailures.push(`Missing standalone image for #${p.id}: ${imgRel}`);
    }
    if (!fs.existsSync(wpImg) || fs.statSync(wpImg).size < 1000) {
      imageFailures.push(`Missing WordPress image for #${p.id}: ${wpImg}`);
    }
    if (!fs.existsSync(shopifyImg) || fs.statSync(shopifyImg).size < 1000) {
      imageFailures.push(`Missing Shopify image for #${p.id}: ${shopifyImg}`);
    }
  }
}
addCheck(
  10,
  "All 50 product images exist as valid assets across Standalone, WordPress, and Shopify",
  imageFailures.length === 0,
  `Checked primary & hover images for ${products.length} products across 3 builds`,
  imageFailures
);

const passCount = checks.filter(c => c.status === "PASS").length;
const failCount = checks.filter(c => c.status === "FAIL").length;

const md = [
  "# VELORA — Final Audit Report",
  "",
  `Generated: ${new Date().toISOString()}`,
  `Script: \`scripts/final-audit.js\``,
  "",
  `## Automated Audit Summary`,
  `- **Total Checks:** ${checks.length}`,
  `- **PASS:** ${passCount}`,
  `- **FAIL:** ${failCount}`,
  "",
  "## Part 3B — Automated Script Checks (1–10)",
  "",
  "| # | Check | Status | Details |",
  "|---|---|---|---|",
  ...checks.map(c => `| ${c.id} | ${c.title} | **${c.status}** | ${c.detail} |`),
  ""
];

if (failCount > 0) {
  md.push("## Failures Detected");
  for (const c of checks.filter(x => x.status === "FAIL")) {
    md.push(`### Check ${c.id}: ${c.title}`);
    c.failures.forEach(f => md.push(`- ${f}`));
    md.push("");
  }
}

md.push(
  "## Note on Legacy Root `index.html`",
  "- Per Safety Rule S3 (no file deletion without approval), the original V3 single-file `VELORA-FINAL/index.html` remains untouched at the working-copy root. The completed Part A multi-file storefront is served from `VELORA-FINAL/standalone/public/index.html`.",
  ""
);

const reportPath = path.join(ROOT, "AUDIT-REPORT.md");
fs.writeFileSync(reportPath, md.join("\n"), "utf8");

console.log(`Audit complete: ${checks.length} checks | PASS: ${passCount} | FAIL: ${failCount}`);
console.log(`Wrote ${reportPath}`);
if (failCount > 0) process.exit(1);
