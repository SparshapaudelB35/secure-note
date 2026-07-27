const ApiError = require("../utils/apiError");

function errorMiddleware(error, _request, response, _next) {
  const known = error instanceof ApiError;
  const statusCode = known ? error.statusCode : 500;
  response.status(statusCode).json({
    success: false,
    message: known ? error.message : "An unexpected error occurred",
    errors: known ? error.errors : [],
    ...(process.env.NODE_ENV !== "production" && !known && { stack: error.stack }),
  });
}

module.exports = errorMiddleware;
