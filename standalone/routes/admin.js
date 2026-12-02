const express = require("express");
const productModel = require("../models/productModel");
const orderModel = require("../models/orderModel");
const { all } = require("../db/database");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.use(requireAdmin);

router.get("/products", async (req, res, next) => {
  try {
    const result = await productModel.listProducts({ limit: 100, page: 1, ...req.query });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get("/orders", async (_req, res, next) => {
  try {
    const orders = await orderModel.listAllOrders();
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

router.get("/subscribers", async (_req, res, next) => {
  try {
    const subscribers = await all("SELECT id, email, created_at FROM newsletter ORDER BY id DESC");
    const backInStock = await all("SELECT * FROM back_in_stock ORDER BY id DESC");
    res.json({ subscribers, backInStock });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
