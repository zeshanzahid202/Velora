const express = require("express");
const orderModel = require("../models/orderModel");
const { extractUser } = require("../middleware/auth");

const router = express.Router();

function getSessionId(req) {
  return (req.headers["x-velora-session"] || "guest-default").toString().slice(0, 64);
}

router.post("/", extractUser, async (req, res, next) => {
  try {
    const {
      customerName,
      customerEmail,
      shippingAddress,
      shippingMethod,
      paymentMethod,
      currency,
      items,
      promoCode,
      giftWrap
    } = req.body || {};

    if (!customerName || !customerName.trim()) {
      return res.status(400).json({ error: "Full name is required." });
    }
    if (!customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      return res.status(400).json({ error: "A valid email address is required." });
    }
    if (!shippingAddress || !shippingAddress.line1 || !shippingAddress.city || !shippingAddress.country) {
      return res.status(400).json({ error: "Complete shipping address (street, city, country) is required." });
    }

    const order = await orderModel.createOrder({
      sessionId: getSessionId(req),
      userId: req.user ? req.user.id : null,
      customerName,
      customerEmail,
      shippingAddress,
      shippingMethod,
      paymentMethod,
      currency,
      clientItems: items,
      promoCode,
      giftWrap
    });
    res.status(201).json({ order });
  } catch (err) {
    if (err.message.includes("empty bag")) return res.status(400).json({ error: err.message });
    next(err);
  }
});

router.get("/track/:orderNumber", async (req, res, next) => {
  try {
    const order = await orderModel.getOrderByNumber(req.params.orderNumber);
    if (!order) return res.status(404).json({ error: "No order found with that reference number." });
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

router.get("/:orderNumber", async (req, res, next) => {
  try {
    const order = await orderModel.getOrderByNumber(req.params.orderNumber);
    if (!order) return res.status(404).json({ error: "Order not found." });
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
