const router = require("express").Router();
const controller = require("../controllers/note.controller");
const auth = require("../middleware/auth.middleware");
const csrf = require("../middleware/csrf.middleware");
const { sensitiveLimiter } = require("../middleware/rateLimit.middleware");
const validate = require("../middleware/validation.middleware");
const asyncHandler = require("../utils/asyncHandler");
const { uuidParams } = require("../validators/common.validator");
const schema = require("../validators/note.validator");

router.use(auth, sensitiveLimiter, csrf);
router.post("/", validate({ body: schema.createNote }), asyncHandler(controller.createNote));
router.get("/", validate({ query: schema.noteQuery }), asyncHandler(controller.getMyNotes));
router.get("/shared", asyncHandler(controller.getSharedNotes));
router.get("/public", asyncHandler(controller.getPublicNotes));
router.get(
  "/global-search",
  validate({ query: schema.noteQuery }),
  asyncHandler(controller.globalSearch),
);
router.get("/search", validate({ query: schema.noteQuery }), asyncHandler(controller.searchNotes));
router.get("/:id", validate({ params: uuidParams }), asyncHandler(controller.getNoteById));
router.patch(
  "/:id",
  validate({ params: uuidParams, body: schema.updateNote }),
  asyncHandler(controller.updateNote),
);
router.delete("/:id", validate({ params: uuidParams }), asyncHandler(controller.deleteNote));

module.exports = router;
