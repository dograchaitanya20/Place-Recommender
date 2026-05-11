const { GooglePlacesClient } = require("../integrations/GooglePlacesClient");

const placesController = {
  async searchNearby(req, res) {
    res.status(501).json({ code: "NOT_IMPLEMENTED", message: "Places nearby search not implemented yet." });
  },
  async getById(req, res) {
    const { placeId } = req.params;
    if (!placeId) {
      const error = new Error("placeId is required");
      error.statusCode = 400;
      throw error;
    }

    const placesClient = new GooglePlacesClient();
    const place = await placesClient.getPlaceDetails(placeId);

    if (!place) {
      return res.status(404).json({
        success: false,
        message: "Place not found"
      });
    }

    return res.json({
      success: true,
      place
    });
  }
};

module.exports = { placesController };

