const router = require("express").Router();
const { getMyActivities } = require("../controllers/activity.controller");
const auth = require("../middleware/auth.middleware");
const csrf = require("../middleware/csrf.middleware");
const validate = require("../middleware/validation.middleware");
const asyncHandler = require("../utils/asyncHandler");
const { activityQuery } = require("../validators/common.validator");

router.get("/", auth, csrf, validate({ query: activityQuery }), asyncHandler(getMyActivities));

module.exports = router;
