const express = require("express");
const engagementModel = require("../models/engagementModel");
const { extractUser } = require("../middleware/auth");

const router = express.Router();

function getSessionId(req) {
  return (req.headers["x-velora-session"] || req.query.sessionId || "guest-default").toString().slice(0, 64);
}

router.get("/", async (req, res, next) => {
  try {
    const items = await engagementModel.getWishlist(getSessionId(req));
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.post("/toggle", extractUser, async (req, res, next) => {
  try {
    const { productId } = req.body || {};
    if (!productId) return res.status(400).json({ error: "productId is required" });
    const result = await engagementModel.toggleWishlist(
      getSessionId(req),
      Number(productId),
      req.user ? req.user.id : null
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
