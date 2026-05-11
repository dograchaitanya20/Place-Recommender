const jwt = require("jsonwebtoken");
const { env } = require("../config/env");

const ACCESS_TTL = "15m";
const REFRESH_TTL = "7d";

function signAccess(payload) {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: ACCESS_TTL });
}

function signRefresh(payload) {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: REFRESH_TTL });
}

function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

module.exports = { signAccess, signRefresh, verifyToken };
