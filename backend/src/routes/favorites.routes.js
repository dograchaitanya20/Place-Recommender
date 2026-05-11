const express = require("express");
const { asyncHandler } = require("../utils/asyncHandler");
const { favoritesController } = require("../controllers/favorites.controller");
const { requireAuth } = require("../middleware/auth.middleware");

const favoritesRoutes = express.Router();

favoritesRoutes.use(requireAuth); // all favorites routes require auth

favoritesRoutes.get("/", asyncHandler(favoritesController.list));
favoritesRoutes.post("/", asyncHandler(favoritesController.add));
favoritesRoutes.get("/:placeId/check", asyncHandler(favoritesController.check));
favoritesRoutes.delete("/:placeId", asyncHandler(favoritesController.remove));

module.exports = { favoritesRoutes };
