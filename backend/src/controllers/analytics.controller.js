const { SearchHistory } = require("../models/SearchHistory");
const { Favorite } = require("../models/Favorite");

const analyticsController = {
  async overview(req, res) {
    const userId = req.user.id;

    const [totalSearches, totalFavorites, moodCounts, recentSearches] = await Promise.all([
      SearchHistory.countDocuments({ userId }),
      Favorite.countDocuments({ userId }),
      SearchHistory.aggregate([
        { $match: { userId: require("mongoose").Types.ObjectId.createFromHexString(userId), detectedMood: { $ne: null } } },
        { $group: { _id: "$detectedMood", count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      SearchHistory.find({ userId }).sort({ createdAt: -1 }).limit(5).lean()
    ]);

    res.json({
      success: true,
      overview: {
        totalSearches,
        totalFavorites,
        moodBreakdown: moodCounts.map(m => ({ mood: m._id, count: m.count })),
        recentSearches
      }
    });
  },

  async moods(req, res) {
    const userId = req.user.id;
    const moodData = await SearchHistory.aggregate([
      { $match: { userId: require("mongoose").Types.ObjectId.createFromHexString(userId) } },
      { $group: { _id: { mood: "$detectedMood", day: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } } }, count: { $sum: 1 } } },
      { $sort: { "_id.day": -1 } },
      { $limit: 60 }
    ]);
    res.json({ success: true, moodData });
  },

  async ingestEvent(req, res) {
    // stub — accept events silently
    res.json({ success: true });
  },

  async funnels(req, res) {
    res.json({ success: true, funnels: [] });
  },

  async groups(req, res) {
    res.json({ success: true, groups: [] });
  }
};

module.exports = { analyticsController };
