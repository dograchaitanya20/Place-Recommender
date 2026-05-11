const express = require("express");
const { asyncHandler } = require("../utils/asyncHandler");
const { historyController } = require("../controllers/history.controller");
const { requireAuth } = require("../middleware/auth.middleware");

const historyRoutes = express.Router();

historyRoutes.use(requireAuth);

historyRoutes.get("/", asyncHandler(historyController.list));
historyRoutes.delete("/clear", asyncHandler(historyController.clear));
historyRoutes.delete("/:id", asyncHandler(historyController.remove));

module.exports = { historyRoutes };
