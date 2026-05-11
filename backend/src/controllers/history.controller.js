const { SearchHistory } = require("../models/SearchHistory");

const historyController = {
  async list(req, res) {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const skip = (page - 1) * limit;

    const [history, total] = await Promise.all([
      SearchHistory.find({ userId: req.user.id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      SearchHistory.countDocuments({ userId: req.user.id })
    ]);

    res.json({ success: true, history, total, page, pages: Math.ceil(total / limit) });
  },

  async remove(req, res) {
    const result = await SearchHistory.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ code: "NOT_FOUND", message: "History entry not found." });
    }
    res.json({ success: true });
  },

  async clear(req, res) {
    await SearchHistory.deleteMany({ userId: req.user.id });
    res.json({ success: true, message: "History cleared." });
  }
};

module.exports = { historyController };
