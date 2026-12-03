const fs = require("fs");
const path = require("path");
const express = require("express");

const { seedDatabase } = require("./db/seed");
const productsRouter = require("./routes/products");
const categoriesRouter = require("./routes/categories");
const cartRouter = require("./routes/cart");
const ordersRouter = require("./routes/orders");
const promoRouter = require("./routes/promo");
const wishlistRouter = require("./routes/wishlist");
const engagementRouter = require("./routes/engagement");
const authRouter = require("./routes/auth");
const adminRouter = require("./routes/admin");

function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "1mb" }));

  // Basic security & cache headers for API vs static assets
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    if (req.path.startsWith("/api/")) {
      res.setHeader("Cache-Control", "no-store");
    }
    next();
  });

  // Healthcheck
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "velora-api", mode: "demo" });
  });

  // REST APIs
  app.use("/api/products", productsRouter);
  app.use("/api/categories", categoriesRouter);
  app.use("/api/cart", cartRouter);
  app.use("/api/orders", ordersRouter);
  app.use("/api/promo", promoRouter);
  app.use("/api/wishlist", wishlistRouter);
  app.use("/api", engagementRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/admin", adminRouter);

  // Serve shared catalogue JSON as static fallback for offline/direct client loading
  const sharedDataDir = path.resolve(__dirname, "../data");
  if (fs.existsSync(sharedDataDir)) {
    app.use("/data", express.static(sharedDataDir, { maxAge: "1h" }));
  }

  // Serve Part A static frontend: cache immutable images long-term, keep CSS/JS/HTML fresh
  const publicDir = path.join(__dirname, "public");
  app.use("/assets", express.static(path.join(publicDir, "assets"), { maxAge: "7d", immutable: true }));
  app.use(express.static(publicDir, {
    extensions: ["html"],
    setHeaders: (res, filePath) => {
      if (/\.(css|js|html)$/i.test(filePath)) {
        res.setHeader("Cache-Control", "no-cache, must-revalidate");
      }
    }
  }));

  // SPA / clean-route fallback to index.html for non-API routes
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) {
      return res.status(404).json({ error: "API route not found" });
    }
    const indexPath = path.join(publicDir, "index.html");
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }
    return res.status(200).send("VELORA API is running. Frontend assets will be served once Phase 4 completes.");
  });

  // Error handler
  app.use((err, _req, res, _next) => {
    console.error("[VELORA API Error]", err);
    res.status(err.status || 500).json({
      error: process.env.NODE_ENV === "production" ? "Internal server error" : err.message
    });
  });

  return app;
}

async function startServer(portOverride) {
  await seedDatabase({ force: false });
  const app = createApp();
  const port = portOverride !== undefined ? portOverride : (parseInt(process.env.PORT, 10) || 3000);
  return new Promise(resolve => {
    const server = app.listen(port, () => {
      const addr = server.address();
      console.log(`VELORA server running at http://localhost:${addr.port}`);
      resolve({ app, server, port: addr.port });
    });
  });
}

if (require.main === module) {
  startServer().catch(err => {
    console.error("Failed to start VELORA server:", err);
    process.exit(1);
  });
}

module.exports = { createApp, startServer };
