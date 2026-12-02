const express = require("express");
const engagementModel = require("../models/engagementModel");

const router = express.Router();

router.post("/validate", async (req, res, next) => {
  try {
    const { code } = req.body || {};
    if (!code || !String(code).trim()) {
      return res.status(400).json({ valid: false, error: "Enter a promo code." });
    }
    const promo = await engagementModel.validatePromoCode(code);
    if (!promo) {
      return res.status(404).json({ valid: false, error: "Promo code not recognized." });
    }
    res.json({ valid: true, promo });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
