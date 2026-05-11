const express = require("express");
const { asyncHandler } = require("../utils/asyncHandler");
const { placesController } = require("../controllers/places.controller");

const placesRoutes = express.Router();

placesRoutes.get("/search/nearby", asyncHandler(placesController.searchNearby));
placesRoutes.get("/:placeId", asyncHandler(placesController.getById));

module.exports = { placesRoutes };

