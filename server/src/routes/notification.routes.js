const router = require("express").Router();
const controller = require("../controllers/notification.controller");
const auth = require("../middleware/auth.middleware");
const csrf = require("../middleware/csrf.middleware");
const validate = require("../middleware/validation.middleware");
const asyncHandler = require("../utils/asyncHandler");
const { uuidParams } = require("../validators/common.validator");

router.use(auth, csrf);
router.get("/", asyncHandler(controller.getNotifications));
router.patch("/read-all", asyncHandler(controller.markAllNotificationsRead));
router.patch(
  "/:id/read",
  validate({ params: uuidParams }),
  asyncHandler(controller.markNotificationRead),
);

module.exports = router;
