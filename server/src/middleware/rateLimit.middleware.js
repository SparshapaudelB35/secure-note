const rateLimit = require("express-rate-limit");
const { createSecurityAlert } = require("../services/security.service");

const createLimiter = (limit, message, type) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: async (request, response) => {
      await createSecurityAlert({
        userId: request.user?.id,
        severity: type === "UPLOAD_RATE_LIMIT" ? "MEDIUM" : "HIGH",
        type,
        description: message,
        ipAddress: request.ip,
      }).catch(() => {});
      response.status(429).json({ success: false, message, errors: [] });
    },
  });

module.exports = {
  globalLimiter: createLimiter(
    Number(process.env.GLOBAL_RATE_LIMIT || 300),
    "Too many requests; please try again later",
    "REQUEST_RATE_LIMIT",
  ),
  sensitiveLimiter: createLimiter(
    Number(process.env.SENSITIVE_RATE_LIMIT || 100),
    "Too many sensitive requests; please slow down",
    "SENSITIVE_RATE_LIMIT",
  ),
  registerLimiter: createLimiter(5, "Too many registration attempts", "REGISTRATION_RATE_LIMIT"),
  loginLimiter: createLimiter(10, "Too many login attempts", "BRUTE_FORCE_ATTEMPT"),
  mfaLimiter: createLimiter(8, "Too many verification attempts", "OTP_RATE_LIMIT"),
  forgotPasswordLimiter: createLimiter(
    5,
    "Too many password reset attempts",
    "PASSWORD_RESET_RATE_LIMIT",
  ),
  uploadLimiter: createLimiter(20, "Too many upload attempts", "UPLOAD_RATE_LIMIT"),
};
