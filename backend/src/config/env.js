const required = (key) => {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
};

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 5002),
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/place_recommender",
  jwtSecret: required("JWT_SECRET"),
  googlePlacesApiKey: process.env.GOOGLE_PLACES_API_KEY,
  required
};

module.exports = { env };

