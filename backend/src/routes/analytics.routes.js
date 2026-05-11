const express = require("express");
const { asyncHandler } = require("../utils/asyncHandler");
const { analyticsController } = require("../controllers/analytics.controller");
const { requireAuth } = require("../middleware/auth.middleware");

const analyticsRoutes = express.Router();

analyticsRoutes.post("/events", asyncHandler(analyticsController.ingestEvent));
analyticsRoutes.get("/overview", requireAuth, asyncHandler(analyticsController.overview));
analyticsRoutes.get("/moods", requireAuth, asyncHandler(analyticsController.moods));
analyticsRoutes.get("/funnels", requireAuth, asyncHandler(analyticsController.funnels));
analyticsRoutes.get("/groups", requireAuth, asyncHandler(analyticsController.groups));

module.exports = { analyticsRoutes };
