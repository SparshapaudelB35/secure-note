const router = require("express").Router();
const controller = require("../controllers/upload.controller");
const auth = require("../middleware/auth.middleware");
const csrf = require("../middleware/csrf.middleware");
const { uploadLimiter } = require("../middleware/rateLimit.middleware");
const { avatarUpload, pdfUpload } = require("../middleware/upload.middleware");
const validate = require("../middleware/validation.middleware");
const asyncHandler = require("../utils/asyncHandler");
const { noteParams } = require("../validators/common.validator");

router.use(auth, csrf);
router.post(
  "/notes/:noteId/file",
  uploadLimiter,
  validate({ params: noteParams }),
  pdfUpload,
  asyncHandler(controller.uploadNotePdf),
);
router.get(
  "/notes/:noteId/file",
  validate({ params: noteParams }),
  asyncHandler(controller.downloadNotePdf),
);
router.delete(
  "/notes/:noteId/file",
  validate({ params: noteParams }),
  asyncHandler(controller.deleteNotePdf),
);
router.post("/avatar", uploadLimiter, avatarUpload, asyncHandler(controller.uploadAvatar));

module.exports = router;
