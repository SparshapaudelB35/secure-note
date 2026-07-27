const router = require("express").Router();
const controller = require("../controllers/share.controller");
const auth = require("../middleware/auth.middleware");
const csrf = require("../middleware/csrf.middleware");
const { sensitiveLimiter } = require("../middleware/rateLimit.middleware");
const validate = require("../middleware/validation.middleware");
const asyncHandler = require("../utils/asyncHandler");
const { noteParams, noteShareParams } = require("../validators/common.validator");
const schema = require("../validators/share.validator");

router.use(auth, sensitiveLimiter, csrf);
router.post(
  "/:noteId/shares",
  validate({ params: noteParams, body: schema.shareNote }),
  asyncHandler(controller.shareNote),
);
router.get(
  "/:noteId/shares",
  validate({ params: noteParams }),
  asyncHandler(controller.getNoteShares),
);
router.patch(
  "/:noteId/shares/:shareId",
  validate({ params: noteShareParams, body: schema.updatePermission }),
  asyncHandler(controller.updateSharePermission),
);
router.delete(
  "/:noteId/shares/:shareId",
  validate({ params: noteShareParams }),
  asyncHandler(controller.revokeShare),
);

module.exports = router;
