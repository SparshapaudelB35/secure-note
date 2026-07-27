const router = require("express").Router();
const { z } = require("zod");
const controller = require("../controllers/admin.controller");
const admin = require("../middleware/admin.middleware");
const auth = require("../middleware/auth.middleware");
const csrf = require("../middleware/csrf.middleware");
const { sensitiveLimiter } = require("../middleware/rateLimit.middleware");
const validate = require("../middleware/validation.middleware");
const asyncHandler = require("../utils/asyncHandler");
const { uuidParams } = require("../validators/common.validator");

const userSearch = z.object({ search: z.string().trim().max(200).optional() }).strict();
const userStatus = z.object({ status: z.enum(["ACTIVE", "LOCKED", "SUSPENDED"]) }).strict();
const recoveryAction = z
  .object({
    action: z.enum([
      "RESET_FAILED_LOGINS",
      "UNLOCK_ACCOUNT",
      "DISABLE_MFA",
      "FORCE_PASSWORD_RESET",
    ]),
    identityVerified: z.boolean().optional(),
  })
  .strict()
  .refine((value) => value.action !== "DISABLE_MFA" || value.identityVerified === true, {
    path: ["identityVerified"],
    message: "Identity verification confirmation is required before disabling MFA",
  });
const activityQuery = z
  .object({
    action: z.string().trim().max(100).optional(),
    userId: z.uuid().optional(),
    limit: z.coerce.number().int().min(1).max(500).optional(),
  })
  .strict();
const alertQuery = z
  .object({ status: z.enum(["OPEN", "REVIEWED", "RESOLVED"]).optional() })
  .strict();
const alertUpdate = z
  .object({
    status: z.enum(["OPEN", "REVIEWED", "RESOLVED"]).optional(),
    comment: z.string().trim().min(1).max(1000).optional(),
  })
  .refine((value) => value.status || value.comment, {
    message: "A status or comment is required",
  });
const blockIp = z
  .object({
    ipAddress: z.string().trim().min(3).max(45),
    reason: z.string().trim().min(3).max(1000),
    isPermanent: z.boolean().default(false),
    blockedUntil: z.iso.datetime().nullable().optional(),
  })
  .strict();
const reportQuery = z
  .object({
    type: z.enum(["daily", "weekly", "monthly", "user-activity", "security"]),
  })
  .strict();

router.use(auth, admin, sensitiveLimiter, csrf);
router.get("/users", validate({ query: userSearch }), asyncHandler(controller.getUsers));
router.get("/users/:id", validate({ params: uuidParams }), asyncHandler(controller.getUserById));
router.patch(
  "/users/:id/status",
  validate({ params: uuidParams, body: userStatus }),
  asyncHandler(controller.updateUserStatus),
);
router.patch(
  "/users/:id/recovery",
  validate({ params: uuidParams, body: recoveryAction }),
  asyncHandler(controller.recoverUserAccount),
);
router.delete("/users/:id", validate({ params: uuidParams }), asyncHandler(controller.deleteUser));
router.get(
  "/activities",
  validate({ query: activityQuery }),
  asyncHandler(controller.getSystemActivities),
);
router.get(
  "/security-alerts",
  validate({ query: alertQuery }),
  asyncHandler(controller.getSecurityAlerts),
);
router.patch(
  "/security-alerts/:id",
  validate({ params: uuidParams, body: alertUpdate }),
  asyncHandler(controller.updateSecurityAlert),
);
router.get("/blocked-ips", asyncHandler(controller.getBlockedIps));
router.post("/blocked-ips", validate({ body: blockIp }), asyncHandler(controller.blockIp));
router.delete(
  "/blocked-ips/:id",
  validate({ params: uuidParams }),
  asyncHandler(controller.unblockIp),
);
router.get("/statistics", asyncHandler(controller.getStatistics));
router.get("/storage", asyncHandler(controller.getStorage));
router.get("/reports", validate({ query: reportQuery }), asyncHandler(controller.generateReport));

module.exports = router;
