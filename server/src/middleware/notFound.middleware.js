const ApiError = require("../utils/apiError");

function notFoundMiddleware(request, _response, next) {
  next(new ApiError(404, `Route ${request.method} ${request.path} was not found`));
}

module.exports = notFoundMiddleware;
