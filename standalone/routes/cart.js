const express = require("express");
const cartModel = require("../models/cartModel");

const router = express.Router();

function getSessionId(req) {
  return (req.headers["x-velora-session"] || req.query.sessionId || "guest-default").toString().slice(0, 64);
}

router.get("/", async (req, res, next) => {
  try {
    const cart = await cartModel.getCart(getSessionId(req));
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

router.post("/items", async (req, res, next) => {
  try {
    const { productId, color, size, quantity } = req.body || {};
    if (!productId) return res.status(400).json({ error: "productId is required" });
    const cart = await cartModel.addItem(getSessionId(req), { productId, color, size, quantity });
    res.status(201).json({ cart });
  } catch (err) {
    if (err.message === "Product not found") return res.status(404).json({ error: err.message });
    next(err);
  }
});

router.patch("/items/:itemId", async (req, res, next) => {
  try {
    const { quantity } = req.body || {};
    const cart = await cartModel.updateItemQty(getSessionId(req), Number(req.params.itemId), quantity);
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

router.delete("/items/:itemId", async (req, res, next) => {
  try {
    const cart = await cartModel.removeItem(getSessionId(req), Number(req.params.itemId));
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

router.post("/promo", async (req, res, next) => {
  try {
    const { code } = req.body || {};
    const result = await cartModel.setPromoCode(getSessionId(req), code);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post("/gift-wrap", async (req, res, next) => {
  try {
    const { enabled } = req.body || {};
    const cart = await cartModel.setGiftWrap(getSessionId(req), Boolean(enabled));
    res.json({ cart });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
