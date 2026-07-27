const { unlink } = require("node:fs/promises");
const path = require("node:path");
const bcrypt = require("bcrypt");
const { Note, User } = require("../models");
const ApiError = require("../utils/apiError");
const safeUser = require("../utils/safeUser");
const { recordActivity } = require("../services/activity.service");
const send = (res, status, message, data = {}) =>
  res.status(status).json({ success: true, message, data });
const getProfile = (req, res) => send(res, 200, "Profile retrieved", { user: safeUser(req.user) });
async function updateProfile(req, res) {
  const allowed = ["fullName", "institution", "course", "bio", "notificationPreference"];
  const data = Object.fromEntries(
    allowed.filter((key) => req.body[key] !== undefined).map((key) => [key, req.body[key]]),
  );
  await req.user.update(data);
  await recordActivity({
    userId: req.user.id,
    action: "PROFILE_UPDATED",
    description: "User updated their profile",
    resourceType: "USER",
    resourceId: req.user.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent"),
  });
  return send(res, 200, "Profile updated", { user: safeUser(req.user) });
}
async function uploadAvatar(req, res) {
  if (!req.file) throw new ApiError(422, "Avatar required");
  await req.user.update({ avatarPath: `/uploads/avatars/${req.file.filename}` });
  await recordActivity({
    userId: req.user.id,
    action: "FILE_UPLOADED",
    description: "User uploaded a profile picture",
    resourceType: "AVATAR",
    resourceId: req.user.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent"),
  });
  return send(res, 200, "Avatar updated", { user: safeUser(req.user) });
}
async function deleteAccount(req, res) {
  const user = await User.scope("withPassword").findByPk(req.user.id);
  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
    throw new ApiError(422, "Current password is incorrect");
  }

  const notes = await Note.findAll({
    where: { ownerId: user.id },
    attributes: ["fileStoredName"],
  });
  const avatarName = user.avatarPath ? path.basename(user.avatarPath) : null;

  await recordActivity({
    userId: user.id,
    action: "ACCOUNT_DELETED",
    description: "User permanently deleted their account",
    resourceType: "USER",
    resourceId: user.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent"),
  });
  await user.destroy();

  await Promise.all([
    ...notes
      .filter((note) => note.fileStoredName)
      .map((note) =>
        unlink(path.resolve("uploads", "notes", path.basename(note.fileStoredName))).catch(
          () => {},
        ),
      ),
    ...(avatarName ? [unlink(path.resolve("uploads", "avatars", avatarName)).catch(() => {})] : []),
  ]);

  res.clearCookie("token");
  return res.status(204).send();
}
async function exportUserData(req, res) {
  return send(res, 200, "Data exported", {
    profile: safeUser(req.user),
    notes: await Note.findAll({ where: { ownerId: req.user.id } }),
  });
}
async function importUserData(req, res) {
  const notes = (req.body.notes || []).map(({ title, subject, content, visibility }) => ({
    title,
    subject,
    content,
    visibility,
    ownerId: req.user.id,
  }));
  const created = await Note.bulkCreate(notes, { validate: true });
  return send(res, 201, "Data imported", { count: created.length });
}
module.exports = {
  getProfile,
  updateProfile,
  uploadAvatar,
  deleteAccount,
  exportUserData,
  importUserData,
};
