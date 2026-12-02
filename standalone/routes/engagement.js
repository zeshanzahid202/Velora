const express = require("express");
const engagementModel = require("../models/engagementModel");

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post("/newsletter", async (req, res, next) => {
  try {
    const { email } = req.body || {};
    if (!email || !EMAIL_RE.test(String(email).trim())) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    const result = await engagementModel.subscribeNewsletter(email);
    res.status(result.alreadySubscribed ? 200 : 201).json({
      subscribed: true,
      ...result,
      message: result.alreadySubscribed
        ? "You are already on our private list."
        : "Welcome to VELORA — private releases and new arrivals confirmed."
    });
  } catch (err) {
    next(err);
  }
});

router.post("/notify", async (req, res, next) => {
  try {
    const { productId, variantSku, color, size, email } = req.body || {};
    if (!productId || !email || !EMAIL_RE.test(String(email).trim())) {
      return res.status(400).json({ error: "Valid productId and email are required." });
    }
    const record = await engagementModel.createBackInStock({
      productId: Number(productId),
      variantSku,
      color,
      size,
      email
    });
    res.status(201).json({
      registered: true,
      record,
      message: "Restock alert saved. We will email you the moment this size returns."
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
