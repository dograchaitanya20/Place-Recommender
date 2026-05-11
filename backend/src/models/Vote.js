const mongoose = require("mongoose");

const VoteSchema = new mongoose.Schema(
  {
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: "GroupSession", required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    placeId: { type: String, required: true },
    value: { type: Number, required: true }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

VoteSchema.index({ sessionId: 1, userId: 1, placeId: 1 }, { unique: true });

const Vote = mongoose.model("Vote", VoteSchema);

module.exports = { Vote };

