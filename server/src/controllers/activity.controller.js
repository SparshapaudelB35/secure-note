const { Activity } = require("../models");
async function getMyActivities(req, res) {
  const page = Number(req.query.page || 1),
    limit = Math.min(Number(req.query.limit || 20), 100);
  const result = await Activity.findAndCountAll({
    where: { userId: req.user.id },
    limit,
    offset: (page - 1) * limit,
    order: [["createdAt", "DESC"]],
  });
  return res.json({
    success: true,
    message: "Activities retrieved",
    data: { items: result.rows, total: result.count, page, limit },
  });
}
module.exports = { getMyActivities };
