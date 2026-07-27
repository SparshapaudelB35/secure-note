const router = require("express").Router();
const controller = require("../controllers/auth.controller");
const auth = require("../middleware/auth.middleware");
const csrf = require("../middleware/csrf.middleware");
const limits = require("../middleware/rateLimit.middleware");
const validate = require("../middleware/validation.middleware");
const asyncHandler = require("../utils/asyncHandler");
const schema = require("../validators/auth.validator");

router.post(
  "/register",
  limits.registerLimiter,
  validate({ body: schema.register }),
  asyncHandler(controller.register),
);
router.post(
  "/login",
  limits.loginLimiter,
  validate({ body: schema.login }),
  asyncHandler(controller.login),
);
router.post(
  "/passwordless/request",
  limits.loginLimiter,
  validate({ body: schema.passwordlessRequest }),
  asyncHandler(controller.requestPasswordless),
);
router.post(
  "/passwordless/verify",
  limits.mfaLimiter,
  validate({ body: schema.passwordlessVerify }),
  asyncHandler(controller.verifyPasswordless),
);
router.post(
  "/verify-mfa",
  limits.mfaLimiter,
  validate({ body: schema.verifyMfa }),
  asyncHandler(controller.verifyMfa),
);
router.post(
  "/resend-mfa",
  limits.mfaLimiter,
  validate({ body: schema.resendMfa }),
  asyncHandler(controller.resendMfa),
);
router.post(
  "/forgot-password",
  limits.forgotPasswordLimiter,
  validate({ body: schema.forgotPassword }),
  asyncHandler(controller.forgotPassword),
);
router.post(
  "/reset-password",
  validate({ body: schema.resetPassword }),
  asyncHandler(controller.resetPassword),
);
router.post(
  "/change-password",
  auth,
  csrf,
  validate({ body: schema.changePassword }),
  asyncHandler(controller.changePassword),
);
router.post("/logout", auth, csrf, asyncHandler(controller.logout));
router.get("/me", auth, asyncHandler(controller.getCurrentUser));

module.exports = router;
