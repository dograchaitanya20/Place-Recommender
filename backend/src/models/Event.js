const mongoose = require("mongoose");

const EventSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: "GroupSession", index: true },
    type: { type: String, required: true, index: true },
    payload: { type: mongoose.Schema.Types.Mixed, default: {} },
    ts: { type: Date, default: Date.now, index: true }
  },
  { timestamps: false }
);

const Event = mongoose.model("Event", EventSchema);

module.exports = { Event };

