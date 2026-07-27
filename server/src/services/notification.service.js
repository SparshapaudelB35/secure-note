const { Notification } = require("../models");

function createNotification({ userId, type, title, message, link = null, metadata = {} }) {
  if (!userId) return Promise.resolve(null);
  return Notification.create({ userId, type, title, message, link, metadata });
}

module.exports = { createNotification };
