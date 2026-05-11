const express = require("express");
const { asyncHandler } = require("../utils/asyncHandler");
const { authController } = require("../controllers/auth.controller");
const { requireAuth } = require("../middleware/auth.middleware");

const authRoutes = express.Router();

authRoutes.post("/register", asyncHandler(authController.register));
authRoutes.post("/login", asyncHandler(authController.login));
authRoutes.post("/refresh", asyncHandler(authController.refresh));
authRoutes.post("/logout", asyncHandler(authController.logout));
authRoutes.get("/me", requireAuth, asyncHandler(authController.me));
authRoutes.patch("/profile", requireAuth, asyncHandler(authController.updateProfile));

module.exports = { authRoutes };
