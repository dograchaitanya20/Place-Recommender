/* eslint-disable no-unused-vars */
function errorHandler(err, req, res, next) {
  const status = err.statusCode || err.status || 500;
  const code = err.code || (status >= 500 ? "INTERNAL_ERROR" : "REQUEST_ERROR");

  if (process.env.NODE_ENV !== "test") {
    // Avoid logging request bodies by default.
    // eslint-disable-next-line no-console
    console.error(err);
  }

  res.status(status).json({
    code,
    message: err.message || "Unexpected error",
    details: process.env.NODE_ENV === "production" ? undefined : err.details
  });
}

module.exports = { errorHandler };

