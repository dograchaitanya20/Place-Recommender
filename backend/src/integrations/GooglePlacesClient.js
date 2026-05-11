const axios = require("axios");
const { env } = require("../config/env");

class GooglePlacesClient {
  constructor({
    apiKey = env.googlePlacesApiKey,
    baseUrl = "https://maps.googleapis.com/maps/api/place"
  } = {}) {

    if (!apiKey) {
      throw new Error("GooglePlacesClient requires GOOGLE_PLACES_API_KEY to be set.");
    }

    this.apiKey = apiKey;

    this.http = axios.create({
      baseURL: baseUrl,
      timeout: 5000
    });
  }

  /**
   * Search nearby places using Google Places Nearby Search API
   */
  async searchNearbyPlaces(lat, lng, radius, type, keyword) {

    const params = {
      key: this.apiKey,
      location: `${lat},${lng}`,
      radius
    };

    if (type) params.type = type;
    if (keyword) params.keyword = keyword;

    try {
      const response = await this.http.get("/nearbysearch/json", { params });

      this.ensureOkStatus(response.data);

      return response.data.results.map((place) =>
        this.normalizePlace(place, lat, lng)
      );

    } catch (err) {
      throw this.wrapError(err, "Failed to fetch nearby places");
    }
  }

  /**
   * Get place details using Google Places Details API
   */
  async getPlaceDetails(placeId) {
    try {

      const params = {
        key: this.apiKey,
        place_id: placeId,
        fields:
          "place_id,name,rating,price_level,geometry,types,formatted_address,vicinity,photos,opening_hours,reviews,url"
      };

      const response = await this.http.get("/details/json", { params });

      this.ensureOkStatus(response.data);

      const place = response.data.result;

      if (!place) return null;

      return this.normalizePlace(place);

    } catch (err) {
      throw this.wrapError(err, "Failed to get place details");
    }
  }

  /**
   * Ensure Google Places status is OK
   */
  ensureOkStatus(payload) {
    const status = payload && payload.status;

    if (status && status !== "OK" && status !== "ZERO_RESULTS") {

      const message =
        payload.error_message || `Google Places API error: ${status}`;

      const error = new Error(message);

      error.code = "GOOGLE_PLACES_API_ERROR";
      error.statusCode = 502;

      error.details = {
        status,
        message: payload.error_message
      };

      throw error;
    }
  }

  /**
   * Normalize Google Places response
   */
  normalizePlace(place, userLat, userLng) {

    const geometry = place.geometry || {};
    const location = geometry.location || {};

    const lat = location.lat;
    const lng = location.lng;

    const photos = Array.isArray(place.photos)
      ? place.photos.map((p) => ({
          photoReference: p.photo_reference,
          width: p.width,
          height: p.height
        }))
      : [];

    let distance = null;

    if (userLat && userLng && lat && lng) {
      distance = this.calculateDistance(userLat, userLng, lat, lng);
    }

    return {
      placeId: place.place_id,
      name: place.name,
      rating: place.rating,
      priceLevel: place.price_level,
      location: {
        lat,
        lng
      },
      types: place.types || [],
      address: place.formatted_address || place.vicinity || null,
      photos,
      distance,
      openNow: place.opening_hours
        ? place.opening_hours.open_now
        : undefined,
      reviews: Array.isArray(place.reviews)
        ? place.reviews.map((review) => ({
            authorName: review.author_name,
            profilePhotoUrl: review.profile_photo_url,
            rating: review.rating,
            relativeTimeDescription: review.relative_time_description,
            text: review.text
          }))
        : [],
      googleMapsUrl: place.url || null
    };
  }

  /**
   * Calculate distance between two coordinates
   */
  calculateDistance(lat1, lon1, lat2, lon2) {

    const R = 6371e3;

    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;

    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) *
        Math.cos(φ2) *
        Math.sin(Δλ / 2) *
        Math.sin(Δλ / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  /**
   * Wrap axios / API errors
   */
  wrapError(err, defaultMessage) {

    if (err && err.code === "GOOGLE_PLACES_API_ERROR") {
      return err;
    }

    const error = new Error(defaultMessage);

    error.code = "GOOGLE_PLACES_CLIENT_ERROR";
    error.statusCode = 502;

    if (err.response) {

      error.details = {
        status: err.response.status,
        data: err.response.data
      };

    } else if (err.request) {

      error.details = {
        message: "No response received from Google Places API"
      };

    } else {

      error.details = {
        message: err.message
      };
    }

    return error;
  }
}

module.exports = { GooglePlacesClient };