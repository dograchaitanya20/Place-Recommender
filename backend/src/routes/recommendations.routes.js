const express = require("express");
const { asyncHandler } = require("../utils/asyncHandler");
const { recommendationsController } = require("../controllers/recommendations.controller");
const { optionalAuth } = require("../middleware/auth.middleware");

const recommendationsRoutes = express.Router();

recommendationsRoutes.post("/", optionalAuth, asyncHandler(recommendationsController.create));

module.exports = { recommendationsRoutes };
