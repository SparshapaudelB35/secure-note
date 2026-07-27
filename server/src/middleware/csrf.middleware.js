const { timingSafeEqual } = require("node:crypto");
const ApiError = require("../utils/apiError");

function csrfMiddleware(request, _response, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return next();
  const cookieToken = request.cookies?.csrfToken;
  const headerToken = request.get("x-csrf-token");
  if (!cookieToken || !headerToken) return next(new ApiError(403, "Invalid CSRF token"));
  const left = Buffer.from(cookieToken);
  const right = Buffer.from(headerToken);
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    return next(new ApiError(403, "Invalid CSRF token"));
  }
  return next();
}

module.exports = csrfMiddleware;
