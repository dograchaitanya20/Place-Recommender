const mongoose = require("mongoose");

const PlaceSnapshotSchema = new mongoose.Schema(
  {
    placeId: { type: String, required: true },
    name: { type: String },
    types: { type: [String], default: [] },
    rating: { type: Number },
    userRatingsTotal: { type: Number },
    priceLevel: { type: Number },
    address: { type: String },
    location: {
      lat: { type: Number },
      lng: { type: Number }
    },
    photoRef: { type: String }
  },
  { _id: false }
);

const FavoriteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    placeId: { type: String, required: true },
    placeSnapshot: { type: PlaceSnapshotSchema, default: undefined },
    tags: { type: [String], default: [] },
    note: { type: String }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

FavoriteSchema.index({ userId: 1, placeId: 1 }, { unique: true });

const Favorite = mongoose.model("Favorite", FavoriteSchema);

module.exports = { Favorite };

