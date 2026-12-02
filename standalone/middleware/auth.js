const crypto = require("crypto");

// Never hard-code a static fallback secret; generate an ephemeral runtime secret if unset.
const SESSION_SECRET = process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim()
  ? process.env.SESSION_SECRET.trim()
  : crypto.randomBytes(32).toString("hex");

function signToken(payload) {
  const data = Buffer.from(JSON.stringify({
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7
  })).toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [data, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", SESSION_SECRET).update(data).digest("base64url");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (parsed.exp && parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, origHash] = String(stored || "").split(":");
  if (!salt || !origHash) return false;
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(origHash, "hex"));
}

function extractUser(req, _res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : null;
  req.user = token ? verifyToken(token) : null;
  next();
}

function requireUser(req, res, next) {
  extractUser(req, res, () => {
    if (!req.user) return res.status(401).json({ error: "Authentication required" });
    next();
  });
}

function requireAdmin(req, res, next) {
  const configured = process.env.ADMIN_API_KEY && process.env.ADMIN_API_KEY.trim();
  if (!configured) {
    return res.status(503).json({
      error: "Admin endpoints are disabled until ADMIN_API_KEY is set in environment variables."
    });
  }
  const provided =
    (req.headers["x-admin-key"] || "").trim() ||
    ((req.headers.authorization || "").startsWith("Bearer ")
      ? req.headers.authorization.slice(7).trim()
      : "");
  if (!provided || provided.length !== configured.length) {
    return res.status(403).json({ error: "Forbidden: invalid admin key" });
  }
  if (!crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(configured))) {
    return res.status(403).json({ error: "Forbidden: invalid admin key" });
  }
  next();
}

module.exports = {
  signToken,
  verifyToken,
  hashPassword,
  verifyPassword,
  extractUser,
  requireUser,
  requireAdmin
};
