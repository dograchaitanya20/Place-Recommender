const express = require("express");
const { asyncHandler } = require("../utils/asyncHandler");
const { groupsController } = require("../controllers/groups.controller");

const groupsRoutes = express.Router();

groupsRoutes.post("/", asyncHandler(groupsController.create));
groupsRoutes.post("/join", asyncHandler(groupsController.join));
groupsRoutes.get("/:id", asyncHandler(groupsController.getById));
groupsRoutes.post("/:id/votes", asyncHandler(groupsController.vote));
groupsRoutes.post("/:id/close", asyncHandler(groupsController.close));

module.exports = { groupsRoutes };

