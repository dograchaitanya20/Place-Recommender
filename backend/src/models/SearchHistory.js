const mongoose = require("mongoose");

const SearchHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true, default: null },
    sessionId: { type: String, index: true }, // anonymous session fallback
    mood: { type: String },
    radius: { type: Number },
    location: {
      lat: { type: Number },
      lng: { type: Number }
    },
    resultsCount: { type: Number, default: 0 },
    topPlaces: [
      {
        placeId: String,
        name: String,
        score: Number,
        _id: false
      }
    ],
    detectedMood: { type: String }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const SearchHistory = mongoose.model("SearchHistory", SearchHistorySchema);

module.exports = { SearchHistory };
