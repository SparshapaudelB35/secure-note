const { Op } = require("sequelize");
const { Notification } = require("../models");
const ApiError = require("../utils/apiError");

async function getNotifications(req, res) {
  const limit = Math.min(Number(req.query.limit || 20), 50);
  const [items, unreadCount] = await Promise.all([
    Notification.findAll({
      where: { userId: req.user.id },
      order: [["createdAt", "DESC"]],
      limit,
    }),
    Notification.count({ where: { userId: req.user.id, readAt: null } }),
  ]);
  return res.json({
    success: true,
    message: "Notifications retrieved",
    data: { items, unreadCount },
  });
}

async function markNotificationRead(req, res) {
  const notification = await Notification.findOne({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!notification) throw new ApiError(404, "Notification not found");
  if (!notification.readAt) await notification.update({ readAt: new Date() });
  return res.json({
    success: true,
    message: "Notification marked as read",
    data: { notification },
  });
}

async function markAllNotificationsRead(req, res) {
  await Notification.update(
    { readAt: new Date() },
    { where: { userId: req.user.id, readAt: { [Op.is]: null } } },
  );
  return res.json({ success: true, message: "All notifications marked as read", data: {} });
}

module.exports = {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
};
