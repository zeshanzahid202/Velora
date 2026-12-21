#!/usr/bin/env node
/**
 * Wrapper so Vercel deployments with Root Directory set to `standalone`
 * can run `node scripts/build-vercel.js` and output to `standalone/dist`.
 */
const fs = require("node:fs");
const path = require("node:path");

const rootScript = path.resolve(__dirname, "../../scripts/build-vercel.js");
if (fs.existsSync(rootScript)) {
  require(rootScript);
} else {
  const publicDir = path.resolve(__dirname, "../public");
  const outDir = path.resolve(process.cwd(), "dist");
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.cpSync(publicDir, outDir, { recursive: true, force: true });
  console.log(`VELORA Vercel build ready: ${outDir} (source: standalone/public)`);
}
