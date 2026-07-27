const { createReadStream } = require("node:fs");
const { unlink } = require("node:fs/promises");
const { getNotePermission } = require("../services/permission.service");
const ApiError = require("../utils/apiError");
const safeUser = require("../utils/safeUser");
const { recordActivity } = require("../services/activity.service");
async function uploadNotePdf(req, res) {
  const { note, permission } = await getNotePermission(req.params.noteId, req.user.id);
  if (!note) throw new ApiError(404, "Note not found");
  if (permission !== "OWNER" || !req.file) throw new ApiError(403, "Upload not permitted");
  await note.update({
    fileOriginalName: req.file.originalname,
    fileStoredName: req.file.filename,
    filePath: req.file.path,
    fileMimeType: req.file.mimetype,
    fileSize: req.file.size,
  });
  await recordActivity({
    userId: req.user.id,
    action: "FILE_UPLOADED",
    description: "User uploaded a PDF",
    resourceType: "NOTE",
    resourceId: note.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent"),
    metadata: { fileSize: req.file.size, mimeType: req.file.mimetype },
  });
  return res.json({ success: true, message: "PDF uploaded", data: { note } });
}
async function downloadNotePdf(req, res) {
  const { note, permission } = await getNotePermission(req.params.noteId, req.user.id);
  if (!note?.filePath) throw new ApiError(404, "File not found");
  if (!permission && note.visibility !== "PUBLIC") throw new ApiError(403, "Access denied");
  res.attachment(note.fileOriginalName);
  createReadStream(note.filePath).pipe(res);
}
async function deleteNotePdf(req, res) {
  const { note, permission } = await getNotePermission(req.params.noteId, req.user.id);
  if (permission !== "OWNER") throw new ApiError(403, "Owner access required");
  if (note.filePath) await unlink(note.filePath).catch(() => {});
  await note.update({
    filePath: null,
    fileOriginalName: null,
    fileStoredName: null,
    fileMimeType: null,
    fileSize: null,
  });
  return res.status(204).send();
}
async function uploadAvatar(req, res) {
  if (!req.file) throw new ApiError(422, "Avatar required");
  await req.user.update({ avatarPath: `/uploads/avatars/${req.file.filename}` });
  return res.json({
    success: true,
    message: "Avatar uploaded",
    data: { user: safeUser(req.user) },
  });
}
module.exports = { uploadNotePdf, downloadNotePdf, deleteNotePdf, uploadAvatar };
