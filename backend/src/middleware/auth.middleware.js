const { verifyToken } = require("../utils/jwt");

/**
 * Require a valid Bearer token. Attaches req.user = { id, email, name, roles }.
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ code: "UNAUTHORIZED", message: "Authentication required." });
  }

  try {
    const payload = verifyToken(token);
    req.user = { id: payload.sub, email: payload.email, name: payload.name, roles: payload.roles };
    next();
  } catch {
    return res.status(401).json({ code: "TOKEN_INVALID", message: "Invalid or expired token." });
  }
}

/**
 * Optional auth — attaches req.user if token present, never blocks.
 */
function optionalAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (token) {
    try {
      const payload = verifyToken(token);
      req.user = { id: payload.sub, email: payload.email, name: payload.name, roles: payload.roles };
    } catch {
      // ignore invalid token
    }
  }
  next();
}

module.exports = { requireAuth, optionalAuth };
