const express = require("express");
const userModel = require("../models/userModel");
const orderModel = require("../models/orderModel");
const { requireUser } = require("../middleware/auth");

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (!name || name.trim().length < 2) {
      return res.status(400).json({ error: "Please enter your full name." });
    }
    if (!email || !EMAIL_RE.test(email.trim())) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }
    const result = await userModel.registerUser({ name, email, password });
    res.status(201).json(result);
  } catch (err) {
    if (err.message.includes("already exists")) return res.status(409).json({ error: err.message });
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }
    const result = await userModel.authenticateUser({ email, password });
    if (!result) return res.status(401).json({ error: "Invalid email or password." });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireUser, async (req, res, next) => {
  try {
    const user = await userModel.getUserProfile(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    const orders = await orderModel.listOrdersByUser(user.id);
    const addresses = await userModel.listAddresses(user.id);
    res.json({ user, orders, addresses });
  } catch (err) {
    next(err);
  }
});

router.post("/addresses", requireUser, async (req, res, next) => {
  try {
    const { label, fullName, line1, line2, city, postalCode, country, isDefault } = req.body || {};
    if (!fullName || !line1 || !city || !postalCode || !country) {
      return res.status(400).json({ error: "All required address fields must be completed." });
    }
    const address = await userModel.addAddress(req.user.id, {
      label, fullName, line1, line2, city, postalCode, country, isDefault
    });
    res.status(201).json({ address });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
