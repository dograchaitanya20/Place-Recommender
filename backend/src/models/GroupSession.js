const mongoose = require("mongoose");

const GeoPointSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: { type: [Number], required: true } // [lng, lat]
  },
  { _id: false }
);

const GroupSessionSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, index: true },
    hostUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: ["active", "closed"], default: "active", index: true },
    location: { type: GeoPointSchema, required: true },
    mood: {
      value: { type: String },
      confidence: { type: Number }
    },
    filters: { type: mongoose.Schema.Types.Mixed, default: {} },
    closedAt: { type: Date }
  },
  { timestamps: true }
);

GroupSessionSchema.index({ location: "2dsphere" });

const GroupSession = mongoose.model("GroupSession", GroupSessionSchema);

module.exports = { GroupSession };

