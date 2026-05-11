const express = require("express");

const { authRoutes } = require("./auth.routes");
const { recommendationsRoutes } = require("./recommendations.routes");
const { placesRoutes } = require("./places.routes");
const { favoritesRoutes } = require("./favorites.routes");
const { historyRoutes } = require("./history.routes");
const { groupsRoutes } = require("./groups.routes");
const { analyticsRoutes } = require("./analytics.routes");

function registerRoutes(app) {
  const router = express.Router();

  router.use("/auth", authRoutes);
  router.use("/recommendations", recommendationsRoutes);
  router.use("/places", placesRoutes);
  router.use("/favorites", favoritesRoutes);
  router.use("/history", historyRoutes);
  router.use("/groups", groupsRoutes);
  router.use("/analytics", analyticsRoutes);

  app.use("/api/v1", router);
}

module.exports = { registerRoutes };
