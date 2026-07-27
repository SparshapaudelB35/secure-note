const { NoteShare, User } = require("../models");
const { getNotePermission } = require("../services/permission.service");
const { recordActivity } = require("../services/activity.service");
const { createNotification } = require("../services/notification.service");
const ApiError = require("../utils/apiError");
const send = (res, status, message, data = {}) =>
  res.status(status).json({ success: true, message, data });
async function requireOwner(noteId, userId) {
  const access = await getNotePermission(noteId, userId);
  if (!access.note) throw new ApiError(404, "Note not found");
  if (access.permission !== "OWNER") throw new ApiError(403, "Owner access required");
  return access.note;
}
async function shareNote(req, res) {
  const note = await requireOwner(req.params.noteId, req.user.id);
  const user = await User.findOne({ where: { email: req.body.email.toLowerCase() } });
  if (!user) throw new ApiError(404, "User not found");
  if (user.id === req.user.id) throw new ApiError(422, "Cannot share with yourself");
  const [share, created] = await NoteShare.findOrCreate({
    where: { noteId: req.params.noteId, sharedWithUserId: user.id },
    defaults: { permission: req.body.permission },
  });
  if (!created) {
    throw new ApiError(409, "This note is already shared with that user");
  }
  await recordActivity({
    userId: req.user.id,
    action: "SHARE_CREATED",
    description: "User shared a note",
    resourceType: "NOTE_SHARE",
    resourceId: share.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent"),
    metadata: { noteId: req.params.noteId, permission: req.body.permission },
  });
  await createNotification({
    userId: user.id,
    type: "NOTE_SHARED",
    title: "A note was shared with you",
    message: `${req.user.fullName} shared “${note.title}” with ${req.body.permission.toLowerCase()} access.`,
    link: `/notes/${note.id}`,
    metadata: { noteId: note.id, permission: req.body.permission },
  });
  return send(res, 201, "Note shared", { share });
}
async function getNoteShares(req, res) {
  await requireOwner(req.params.noteId, req.user.id);
  return send(res, 200, "Shares retrieved", {
    shares: await NoteShare.findAll({ where: { noteId: req.params.noteId } }),
  });
}
async function updateSharePermission(req, res) {
  const note = await requireOwner(req.params.noteId, req.user.id);
  const share = await NoteShare.findByPk(req.params.shareId);
  if (!share) throw new ApiError(404, "Share not found");
  await share.update({ permission: req.body.permission });
  await createNotification({
    userId: share.sharedWithUserId,
    type: "SHARE_UPDATED",
    title: "Note access updated",
    message: `Your access to “${note.title}” is now ${req.body.permission.toLowerCase()}.`,
    link: `/notes/${note.id}`,
    metadata: { noteId: note.id, permission: req.body.permission },
  });
  return send(res, 200, "Share updated", { share });
}
async function revokeShare(req, res) {
  const note = await requireOwner(req.params.noteId, req.user.id);
  const share = await NoteShare.findOne({
    where: { id: req.params.shareId, noteId: req.params.noteId },
  });
  if (!share) throw new ApiError(404, "Share not found");
  await share.destroy();
  await createNotification({
    userId: share.sharedWithUserId,
    type: "SHARE_REMOVED",
    title: "Note access removed",
    message: `Your access to “${note.title}” was removed.`,
    metadata: { noteId: note.id },
  });
  await recordActivity({
    userId: req.user.id,
    action: "SHARE_REMOVED",
    description: "User removed a note share",
    resourceType: "NOTE_SHARE",
    resourceId: req.params.shareId,
    ipAddress: req.ip,
    userAgent: req.get("user-agent"),
  });
  return res.status(204).send();
}
module.exports = { shareNote, getNoteShares, updateSharePermission, revokeShare };
