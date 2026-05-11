const bcrypt = require("bcryptjs");
const { User } = require("../models/User");
const { signAccess, signRefresh, verifyToken } = require("../utils/jwt");

const SALT_ROUNDS = 12;

function buildTokenPayload(user) {
  return { sub: user._id.toString(), email: user.email, name: user.name, roles: user.roles };
}

const authController = {
  async register(req, res) {
    const { email, password, name } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ code: "VALIDATION_ERROR", message: "email and password are required." });
    }
    if (password.length < 8) {
      return res.status(400).json({ code: "VALIDATION_ERROR", message: "Password must be at least 8 characters." });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ code: "EMAIL_TAKEN", message: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({ email: email.toLowerCase().trim(), passwordHash, name: name?.trim() });

    const payload = buildTokenPayload(user);
    const accessToken = signAccess(payload);
    const refreshToken = signRefresh(payload);

    res.status(201).json({
      success: true,
      accessToken,
      refreshToken,
      user: { id: user._id, email: user.email, name: user.name, preferences: user.preferences }
    });
  },

  async login(req, res) {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ code: "VALIDATION_ERROR", message: "email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ code: "INVALID_CREDENTIALS", message: "Invalid email or password." });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ code: "INVALID_CREDENTIALS", message: "Invalid email or password." });
    }

    const payload = buildTokenPayload(user);
    const accessToken = signAccess(payload);
    const refreshToken = signRefresh(payload);

    res.json({
      success: true,
      accessToken,
      refreshToken,
      user: { id: user._id, email: user.email, name: user.name, preferences: user.preferences }
    });
  },

  async refresh(req, res) {
    const { refreshToken } = req.body || {};
    if (!refreshToken) {
      return res.status(400).json({ code: "VALIDATION_ERROR", message: "refreshToken is required." });
    }

    let payload;
    try {
      payload = verifyToken(refreshToken);
    } catch {
      return res.status(401).json({ code: "TOKEN_INVALID", message: "Invalid or expired refresh token." });
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({ code: "TOKEN_INVALID", message: "User not found." });
    }

    const newPayload = buildTokenPayload(user);
    const accessToken = signAccess(newPayload);
    const newRefreshToken = signRefresh(newPayload);

    res.json({ success: true, accessToken, refreshToken: newRefreshToken });
  },

  async logout(req, res) {
    // Stateless JWT — client discards tokens. Could add a blocklist here.
    res.json({ success: true, message: "Logged out." });
  },

  async me(req, res) {
    const { requireAuth } = require("../middleware/auth.middleware");
    // This route is protected by requireAuth middleware in the router.
    const user = await User.findById(req.user.id).select("-passwordHash");
    if (!user) {
      return res.status(404).json({ code: "NOT_FOUND", message: "User not found." });
    }
    res.json({ success: true, user });
  },

  async updateProfile(req, res) {
    const { name, preferences } = req.body || {};
    const update = {};
    if (name !== undefined) update.name = name.trim();
    if (preferences !== undefined) update.preferences = preferences;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: update },
      { new: true, runValidators: true }
    ).select("-passwordHash");

    if (!user) {
      return res.status(404).json({ code: "NOT_FOUND", message: "User not found." });
    }
    res.json({ success: true, user });
  }
};

module.exports = { authController };
