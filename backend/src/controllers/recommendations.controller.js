const { RecommendationService } = require("../services/RecommendationService");
const { SearchHistory } = require("../models/SearchHistory");

const recommendationsController = {
  async create(req, res) {
    const { location, radius, type, keyword, mood, preferences } = req.body || {};

    if (!location || typeof location.lat !== "number" || typeof location.lng !== "number") {
      const error = new Error("location with numeric lat and lng is required");
      error.statusCode = 400;
      throw error;
    }
    if (typeof radius !== "number" || radius <= 0) {
      const error = new Error("radius must be a positive number");
      error.statusCode = 400;
      throw error;
    }

    const recommendationService = new RecommendationService();
    const results = await recommendationService.getRecommendations({
      userLocation: location,
      radius,
      type,
      keyword,
      mood,
      preferences
    });

    // Persist search history (fire-and-forget)
    SearchHistory.create({
      userId: req.user?.id || null,
      sessionId: req.headers["x-session-id"] || null,
      mood: mood || null,
      radius,
      location,
      resultsCount: results.results.length,
      topPlaces: results.results.slice(0, 5).map(p => ({
        placeId: p.placeId,
        name: p.name,
        score: p.score
      })),
      detectedMood: results.moodDetected || null
    }).catch(() => {}); // silent

    res.json({ success: true, results });
  }
};

module.exports = { recommendationsController };
