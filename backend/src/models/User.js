const mongoose = require("mongoose");

const PreferencesSchema = new mongoose.Schema(
  {
    likedTypes: { type: [String], default: [] },
    dislikedTypes: { type: [String], default: [] },
    priceRange: { type: [Number], default: [] }, // e.g. [1, 3]
    maxDistanceMeters: { type: Number }
  },
  { _id: false }
);

const GeoPointSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: { type: [Number], default: undefined } // [lng, lat]
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, trim: true },
    roles: { type: [String], default: ["user"] },
    homeLocation: { type: GeoPointSchema, default: undefined },
    preferences: { type: PreferencesSchema, default: () => ({}) }
  },
  { timestamps: true }
);

UserSchema.index({ homeLocation: "2dsphere" });

const User = mongoose.model("User", UserSchema);

module.exports = { User };

