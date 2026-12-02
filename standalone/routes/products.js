const express = require("express");
const productModel = require("../models/productModel");

const router = express.Router();

router.get("/reviews/latest", async (req, res, next) => {
  try {
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 6));
    const reviews = await productModel.listLatestReviews(limit);
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const result = await productModel.listProducts(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const product = await productModel.getProductByIdOrSlug(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

router.post("/:id/reviews", async (req, res, next) => {
  try {
    const product = await productModel.getProductByIdOrSlug(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });
    const { authorName, rating, fitRating, qualityRating, title, body } = req.body || {};
    if (!authorName || !authorName.trim() || !title || !title.trim() || !body || body.trim().length < 8) {
      return res.status(400).json({ error: "Please provide your name, review title, and at least 8 characters." });
    }
    const review = await productModel.createReview({
      productId: product.id,
      authorName,
      rating,
      fitRating,
      qualityRating,
      title,
      body
    });
    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
