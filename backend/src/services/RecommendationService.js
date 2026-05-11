const { GooglePlacesClient } = require("../integrations/GooglePlacesClient");
const { MoodService } = require("./MoodService");

class RecommendationService {
  constructor({ placesClient } = {}) {
    this.placesClient = placesClient || new GooglePlacesClient();
    this.moodService = new MoodService();
  }

  async getRecommendations({
    userLocation,
    radius,
    type,
    keyword,
    mood,
    preferences = {}
  }) {
    if (
      !userLocation ||
      typeof userLocation.lat !== "number" ||
      typeof userLocation.lng !== "number"
    ) {
      throw new Error("userLocation with numeric lat and lng is required");
    }

    const { lat, lng } = userLocation;

    /* ---- Detect mood using NLP rules ---- */
    const moodResult = this.moodService.detectMood(mood || "");
    const detectedMood = moodResult.mood;
    const suggestedTypes = moodResult.suggestedTypes;

    /* ---- Choose search type ---- */
    const searchType = type || suggestedTypes[0] || "restaurant";

    /* ---- Fetch candidate places ---- */
    const candidates = await this.placesClient.searchNearbyPlaces(
      lat,
      lng,
      radius,
      searchType,
      keyword
    );

    // Show only places that have a valid rating value.
    const ratedCandidates = candidates.filter(
      (place) => typeof place.rating === "number" && !Number.isNaN(place.rating)
    );

    const scored = ratedCandidates.map((place) => {
      const { score, reasons } = this.scorePlace(
        place,
        userLocation,
        detectedMood,
        preferences
      );

      return {
        placeId: place.placeId,
        name: place.name,
        score,
        reasons,
        snapshot: place
      };
    });

    scored.sort((a, b) => b.score - a.score);

    return {
      moodDetected: detectedMood,
      suggestedTypes,
      results: scored.slice(0, 10)
    };
  }

  calculateDistance(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;

    const R = 6371e3;
    const φ1 = toRad(lat1);
    const φ2 = toRad(lat2);
    const Δφ = toRad(lat2 - lat1);
    const Δλ = toRad(lng2 - lng1);

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
        Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  scorePlace(place, userLocation, mood, preferences = {}) {
    const reasons = [];

    const rating = typeof place.rating === "number" ? place.rating : 0;
    const ratingScore = Math.min(Math.max((rating - 3) / 2, 0), 1);

    if (rating >= 4.5) reasons.push("high rating");

    let distanceScore = 0.5;

    if (
      place.location &&
      typeof place.location.lat === "number" &&
      typeof place.location.lng === "number"
    ) {
      const distanceMeters = this.calculateDistance(
        userLocation.lat,
        userLocation.lng,
        place.location.lat,
        place.location.lng
      );

      if (distanceMeters <= 500) distanceScore = 1;
      else if (distanceMeters <= 1000) distanceScore = 0.85;
      else if (distanceMeters <= 3000) distanceScore = 0.6;
      else if (distanceMeters <= 5000) distanceScore = 0.4;
      else distanceScore = 0.2;

      if (distanceMeters <= 1000) reasons.push("close distance");
    }

    const priceLevel =
      typeof place.priceLevel === "number" ? place.priceLevel : null;

    const priceRange = preferences.priceRange;
    let priceScore = 0.5;

    if (priceLevel != null && Array.isArray(priceRange)) {
      const [min, max] = priceRange;

      if (priceLevel >= min && priceLevel <= max) {
        priceScore = 1;
        reasons.push("price matches preference");
      } else {
        const distanceFromRange =
          priceLevel < min
            ? min - priceLevel
            : priceLevel > max
            ? priceLevel - max
            : 0;

        priceScore = Math.max(0.1, 1 - 0.3 * distanceFromRange);
      }
    }

    let openScore = 0.5;

    if (typeof place.openNow === "boolean") {
      openScore = place.openNow ? 1 : 0.2;

      if (place.openNow) reasons.push("open now");
    }

    const moodScore = this.computeMoodScore(
      place,
      mood,
      preferences,
      reasons
    );

    // Keep score tightly aligned to the 5-star rating.
    // 4.7 stars ~94, 4.3 ~86, with only minor contextual tuning.
    const baseScore = Math.min(100, Math.max(0, rating * 20));

    // Contextual fine-tuning only (very small adjustments around base score)
    const distanceAdjustment = (distanceScore - 0.5) * 8;
    const priceAdjustment = (priceScore - 0.5) * 5;
    const openAdjustment = (openScore - 0.5) * 4;
    const moodAdjustment = (moodScore - 0.5) * 5;

    const rawScore =
      baseScore +
      distanceAdjustment +
      priceAdjustment +
      openAdjustment +
      moodAdjustment;

    // Hard guardrail: score can only move slightly around rating-based baseline.
    const minAllowed = baseScore - 6;
    const maxAllowed = baseScore + 6;

    const score = Number(
      Math.min(
        100,
        Math.max(
          0,
          Math.min(maxAllowed, Math.max(minAllowed, rawScore))
        )
      ).toFixed(2)
    );

    return {
      score,
      reasons: Array.from(new Set(reasons))
    };
  }

  computeMoodScore(place, mood, preferences, reasons) {
    if (!mood && !preferences) return 0.5;

    const placeTypes = Array.isArray(place.types) ? place.types : [];
    const lowerMood = (mood || "").toLowerCase();

    const moodTypeMap = {
      calm: ["park", "spa", "library", "museum"],
      relaxed: ["park", "spa", "cafe"],
      romantic: ["restaurant", "park", "art_gallery"],
      adventurous: ["bar", "night_club", "amusement_park"],
      social: ["bar", "cafe", "restaurant", "night_club"],
      focused: ["library", "cafe"]
    };

    let targetTypes = [];

    for (const [key, types] of Object.entries(moodTypeMap)) {
      if (lowerMood.includes(key)) {
        targetTypes = types;
        break;
      }
    }

    let moodScore = 0.5;

    if (targetTypes.length > 0) {
      const intersects = placeTypes.some((t) =>
        targetTypes.includes(t)
      );

      if (intersects) {
        moodScore = 1;
        reasons.push("matches mood");
      } else {
        moodScore = 0.4;
      }
    }

    const liked = preferences.likedTypes || [];
    const disliked = preferences.dislikedTypes || [];

    if (placeTypes.some((t) => liked.includes(t))) {
      moodScore = Math.min(1, moodScore + 0.2);
      reasons.push("matches your preferences");
    }

    if (placeTypes.some((t) => disliked.includes(t))) {
      moodScore = Math.max(0, moodScore - 0.3);
      reasons.push("avoids your dislikes");
    }

    return Math.max(0, Math.min(1, moodScore));
  }
}

module.exports = { RecommendationService };
