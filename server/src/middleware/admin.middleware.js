const ApiError = require("../utils/apiError");
const { createSecurityAlert } = require("../services/security.service");

async function adminMiddleware(request, _response, next) {
  if (request.user?.role !== "ADMIN") {
    await createSecurityAlert({
      userId: request.user?.id,
      severity: "MEDIUM",
      type: "UNAUTHORIZED_ADMIN_ACCESS",
      description: "A non-administrator attempted to access an administrator endpoint",
      ipAddress: request.ip,
    }).catch(() => {});
    return next(new ApiError(403, "Administrator access required"));
  }
  next();
}

module.exports = adminMiddleware;
