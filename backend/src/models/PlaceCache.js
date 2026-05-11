const mongoose = require("mongoose");

const PlaceCacheSchema = new mongoose.Schema(
  {
    placeId: { type: String, required: true, unique: true, index: true },
    snapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
    source: { type: String },
    fetchedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date }
  },
  { timestamps: false }
);

PlaceCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const PlaceCache = mongoose.model("PlaceCache", PlaceCacheSchema);

module.exports = { PlaceCache };

