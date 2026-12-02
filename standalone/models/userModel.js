const { get, all, run } = require("../db/database");
const { hashPassword, verifyPassword, signToken } = require("../middleware/auth");

async function registerUser({ name, email, password }) {
  const cleanEmail = String(email).trim().toLowerCase();
  const existing = await get("SELECT id FROM users WHERE email = ?", [cleanEmail]);
  if (existing) throw new Error("An account with this email already exists.");

  const passwordHash = hashPassword(password);
  const res = await run(
    "INSERT INTO users (name, email, password_hash, loyalty_points) VALUES (?, ?, ?, 50)",
    [name.trim(), cleanEmail, passwordHash]
  );
  const user = await get("SELECT id, name, email, loyalty_points, created_at FROM users WHERE id = ?", [res.lastID]);
  const token = signToken({ id: user.id, email: user.email, name: user.name });
  return { user, token };
}

async function authenticateUser({ email, password }) {
  const cleanEmail = String(email).trim().toLowerCase();
  const user = await get("SELECT * FROM users WHERE email = ?", [cleanEmail]);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return null;
  }
  const token = signToken({ id: user.id, email: user.email, name: user.name });
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      loyalty_points: user.loyalty_points,
      created_at: user.created_at
    },
    token
  };
}

async function getUserProfile(userId) {
  return get("SELECT id, name, email, loyalty_points, created_at FROM users WHERE id = ?", [userId]);
}

async function listAddresses(userId) {
  return all("SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC", [userId]);
}

async function addAddress(userId, { label, fullName, line1, line2, city, postalCode, country, isDefault }) {
  if (isDefault) {
    await run("UPDATE addresses SET is_default = 0 WHERE user_id = ?", [userId]);
  }
  const res = await run(
    `INSERT INTO addresses (user_id, label, full_name, line1, line2, city, postal_code, country, is_default)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, label || "Home", fullName.trim(), line1.trim(), (line2 || "").trim(), city.trim(), postalCode.trim(), country.trim(), isDefault ? 1 : 0]
  );
  return get("SELECT * FROM addresses WHERE id = ?", [res.lastID]);
}

module.exports = {
  registerUser,
  authenticateUser,
  getUserProfile,
  listAddresses,
  addAddress
};
