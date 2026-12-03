#!/usr/bin/env node
/**
 * VELORA — Cross-platform Vercel static bundle builder.
 * Builds ./dist from vercel-deploy/ (or standalone/public/ + data/products.json fallback).
 */

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.resolve(process.cwd(), "dist");
const BUNDLE_ENTRIES = ["index.html", "assets", "css", "data", "js"];

function copyTree(src, dest) {
  fs.cpSync(src, dest, { recursive: true, force: true });
}

function buildFromVercelDeploy(srcDir) {
  for (const entry of BUNDLE_ENTRIES) {
    copyTree(path.join(srcDir, entry), path.join(OUT_DIR, entry));
  }
  return "vercel-deploy";
}

function buildFromStandalone(standalonePublic, productsJson) {
  for (const entry of ["index.html", "assets", "css", "js"]) {
    copyTree(path.join(standalonePublic, entry), path.join(OUT_DIR, entry));
  }
  fs.mkdirSync(path.join(OUT_DIR, "data"), { recursive: true });
  fs.copyFileSync(productsJson, path.join(OUT_DIR, "data", "products.json"));

  const indexPath = path.join(OUT_DIR, "index.html");
  let html = fs.readFileSync(indexPath, "utf8");
  if (!html.includes('name="velora-api-mode"')) {
    html = html.replace(
      /<meta\s+charset=["']UTF-8["']\s*>/i,
      '<meta charset="UTF-8">\n  <meta name="velora-api-mode" content="static">'
    );
    fs.writeFileSync(indexPath, html, "utf8");
  }
  return "standalone/public + data/products.json";
}

function main() {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const deployDir = path.join(ROOT, "vercel-deploy");
  const standalonePublic = path.join(ROOT, "standalone", "public");
  const productsJson = path.join(ROOT, "data", "products.json");

  let sourceLabel = "";
  if (fs.existsSync(path.join(deployDir, "index.html"))) {
    sourceLabel = buildFromVercelDeploy(deployDir);
  } else if (fs.existsSync(path.join(standalonePublic, "index.html")) && fs.existsSync(productsJson)) {
    sourceLabel = buildFromStandalone(standalonePublic, productsJson);
  } else {
    console.error("VELORA Vercel build error: static bundle source not found.");
    console.error("cwd:", process.cwd(), "entries:", fs.readdirSync(process.cwd()));
    console.error("ROOT:", ROOT, "entries:", fs.existsSync(ROOT) ? fs.readdirSync(ROOT) : "missing");
    process.exit(1);
  }

  const required = [
    path.join(OUT_DIR, "index.html"),
    path.join(OUT_DIR, "css", "tokens.css"),
    path.join(OUT_DIR, "js", "app.js"),
    path.join(OUT_DIR, "data", "products.json")
  ];
  for (const filePath of required) {
    if (!fs.existsSync(filePath) || fs.statSync(filePath).size === 0) {
      console.error(`VELORA Vercel build error: missing or empty output ${filePath}`);
      process.exit(1);
    }
  }

  console.log(`VELORA static Vercel output built cleanly in ${OUT_DIR} from ${sourceLabel}`);
}

main();
