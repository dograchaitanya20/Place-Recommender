/**
 * Maps mood categories to trigger phrases and suggested Google Place types.
 * Order matters: first matching mood wins for phrases that could match multiple moods.
 */
const MOOD_RULES = [
  {
    mood: "romantic",
    keywords: ["romantic", "date", "dinner for two", "candlelit", "anniversary", "intimate"],
    suggestedTypes: ["restaurant"]
  },
  {
    mood: "calm",
    keywords: ["chill", "relax", "calm", "quiet", "peaceful", "cozy", "unwind", "de-stress", "stress"],
    suggestedTypes: ["cafe", "park", "spa", "library"]
  },
  {
    mood: "social",
    keywords: ["fun", "friends", "party", "hangout", "group", "night out", "celebrate", "drinks with"],
    suggestedTypes: ["bar", "restaurant", "night_club"]
  },
  {
    mood: "adventurous",
    keywords: ["adventure", "exciting", "thrill", "explore", "new experience", "adrenaline"],
    suggestedTypes: ["amusement_park", "park", "gym", "stadium"]
  },
  {
    mood: "focused",
    keywords: ["work", "study", "focus", "productive", "concentration", "quiet to work"],
    suggestedTypes: ["library", "cafe"]
  },
  {
    mood: "relaxed",
    keywords: ["relaxed", "laid back", "easygoing", "low key"],
    suggestedTypes: ["cafe", "park", "restaurant"]
  }
];

/** Place-type hints: phrases that directly suggest a type (e.g. "cafe", "dinner"). */
const TYPE_HINTS = [
  { phrases: ["cafe", "coffee", "coffee shop", "espresso"], types: ["cafe"] },
  { phrases: ["restaurant", "dinner", "lunch", "eat", "food", "meal"], types: ["restaurant"] },
  { phrases: ["bar", "drinks", "pub", "cocktail", "beer"], types: ["bar"] },
  { phrases: ["park", "outdoors", "nature", "walk"], types: ["park"] },
  { phrases: ["spa", "massage", "wellness"], types: ["spa"] },
  { phrases: ["library", "study", "books"], types: ["library"] },
  { phrases: ["club", "dancing", "nightclub"], types: ["night_club"] },
  { phrases: ["gym", "workout", "exercise"], types: ["gym"] }
];

class MoodService {
  constructor() {}

  /**
   * Convert natural language mood text into a structured mood category and suggested place types.
   *
   * @param {string} text - Raw mood description (e.g. "chill cafe to relax", "romantic dinner")
   * @returns {{ mood: string, suggestedTypes: string[] }}
   */
  detectMood(text) {
    const normalized = (text || "").toLowerCase().trim();
    if (!normalized) {
      return { mood: "neutral", suggestedTypes: ["restaurant", "cafe", "park"] };
    }

    let matchedMood = "neutral";
    const typeSet = new Set();

    // 1) Match mood category and add its suggested types
    for (const rule of MOOD_RULES) {
      const hasMatch = rule.keywords.some((kw) => normalized.includes(kw));
      if (hasMatch) {
        matchedMood = rule.mood;
        rule.suggestedTypes.forEach((t) => typeSet.add(t));
        break;
      }
    }

    // 2) Add types from explicit place-type hints in the text
    for (const { phrases, types } of TYPE_HINTS) {
      const hasMatch = phrases.some((p) => normalized.includes(p));
      if (hasMatch) types.forEach((t) => typeSet.add(t));
    }

    const suggestedTypes = typeSet.size > 0 ? Array.from(typeSet) : ["restaurant", "cafe", "park"];

    return {
      mood: matchedMood,
      suggestedTypes
    };
  }
}

module.exports = { MoodService };
