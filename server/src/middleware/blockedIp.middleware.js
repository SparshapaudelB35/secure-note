const { isIpBlocked } = require("../services/security.service");
const ApiError = require("../utils/apiError");

async function blockedIpMiddleware(request, _response, next) {
  try {
    if (await isIpBlocked(request.ip)) {
      return next(new ApiError(403, "Access denied"));
    }
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = blockedIpMiddleware;
