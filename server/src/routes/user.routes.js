const router = require("express").Router();
const controller = require("../controllers/user.controller");
const auth = require("../middleware/auth.middleware");
const csrf = require("../middleware/csrf.middleware");
const { sensitiveLimiter } = require("../middleware/rateLimit.middleware");
const { avatarUpload } = require("../middleware/upload.middleware");
const validate = require("../middleware/validation.middleware");
const asyncHandler = require("../utils/asyncHandler");
const schema = require("../validators/user.validator");

router.use(auth, sensitiveLimiter, csrf);
router.get("/profile", asyncHandler(controller.getProfile));
router.delete(
  "/profile",
  validate({ body: schema.deleteAccount }),
  asyncHandler(controller.deleteAccount),
);
router.patch(
  "/profile",
  validate({ body: schema.updateProfile }),
  asyncHandler(controller.updateProfile),
);
router.post("/profile/avatar", avatarUpload, asyncHandler(controller.uploadAvatar));
router.get("/profile/export", asyncHandler(controller.exportUserData));
router.post(
  "/profile/import",
  validate({ body: schema.importData }),
  asyncHandler(controller.importUserData),
);

module.exports = router;
