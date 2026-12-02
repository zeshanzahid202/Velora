const express = require("express");
const productModel = require("../models/productModel");

const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    const categories = await productModel.listCategories();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
