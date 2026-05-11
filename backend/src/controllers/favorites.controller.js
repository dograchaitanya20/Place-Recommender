const { Favorite } = require("../models/Favorite");

const favoritesController = {
  async list(req, res) {
    const favorites = await Favorite.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, favorites });
  },

  async add(req, res) {
    const { placeId, placeSnapshot, tags, note } = req.body || {};

    if (!placeId) {
      return res.status(400).json({ code: "VALIDATION_ERROR", message: "placeId is required." });
    }

    // upsert — idempotent
    const favorite = await Favorite.findOneAndUpdate(
      { userId: req.user.id, placeId },
      { $set: { placeSnapshot, tags: tags || [], note: note || "" } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(201).json({ success: true, favorite });
  },

  async remove(req, res) {
    const { placeId } = req.params;
    const result = await Favorite.deleteOne({ userId: req.user.id, placeId });

    if (result.deletedCount === 0) {
      return res.status(404).json({ code: "NOT_FOUND", message: "Favorite not found." });
    }
    res.json({ success: true, message: "Removed from favorites." });
  },

  async check(req, res) {
    const { placeId } = req.params;
    const exists = await Favorite.exists({ userId: req.user.id, placeId });
    res.json({ success: true, isFavorite: Boolean(exists) });
  }
};

module.exports = { favoritesController };
