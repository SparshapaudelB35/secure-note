const ApiError = require("../utils/apiError");

const normalizeIp = (ip = "") => ip.replace(/^::ffff:/, "");

function ipAccessMiddleware(request, _response, next) {
  const allowed = (process.env.IP_ALLOW_LIST || "")
    .split(",")
    .map((ip) => normalizeIp(ip.trim()))
    .filter(Boolean);
  if (process.env.ENFORCE_IP_ALLOW_LIST === "true" && !allowed.includes(normalizeIp(request.ip))) {
    return next(new ApiError(403, "This network is not allowed"));
  }
  return next();
}

module.exports = ipAccessMiddleware;
