const { Op } = require("sequelize");
const { Note, NoteShare, User } = require("../models");
const { getNotePermission } = require("../services/permission.service");
const { recordActivity } = require("../services/activity.service");
const ApiError = require("../utils/apiError");
const send = (res, status, message, data = {}) =>
  res.status(status).json({ success: true, message, data });
async function createNote(req, res) {
  const { title, subject, content, visibility } = req.body;
  const note = await Note.create({ title, subject, content, visibility, ownerId: req.user.id });
  await recordActivity({
    userId: req.user.id,
    action: "NOTE_CREATED",
    description: "User created a note",
    resourceType: "NOTE",
    resourceId: note.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent"),
    metadata: { subject },
  });
  return send(res, 201, "Note created", { note });
}
async function getMyNotes(req, res) {
  const items = await Note.findAll({
    where: { ownerId: req.user.id },
    order: [["updatedAt", "DESC"]],
  });
  return send(res, 200, "Notes retrieved", { items });
}
async function getNoteById(req, res) {
  const access = await getNotePermission(req.params.id, req.user.id);
  if (!access.note) throw new ApiError(404, "Note not found");
  if (!access.permission && access.note.visibility !== "PUBLIC")
    throw new ApiError(403, "Access denied");
  return send(res, 200, "Note retrieved", access);
}
async function updateNote(req, res) {
  const { note, permission } = await getNotePermission(req.params.id, req.user.id);
  if (!note) throw new ApiError(404, "Note not found");
  if (!["OWNER", "EDITOR"].includes(permission)) throw new ApiError(403, "Access denied");
  const { title, subject, content } = req.body;
  await note.update({
    title,
    subject,
    content,
    ...(permission === "OWNER" && req.body.visibility && { visibility: req.body.visibility }),
  });
  return send(res, 200, "Note updated", { note });
}
async function deleteNote(req, res) {
  const { note, permission } = await getNotePermission(req.params.id, req.user.id);
  if (!note) throw new ApiError(404, "Note not found");
  if (permission !== "OWNER") throw new ApiError(403, "Owner access required");
  await note.destroy();
  await recordActivity({
    userId: req.user.id,
    action: "NOTE_DELETED",
    description: "User deleted a note",
    resourceType: "NOTE",
    resourceId: note.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent"),
  });
  return res.status(204).send();
}
async function getSharedNotes(req, res) {
  const shares = await NoteShare.findAll({
    where: { sharedWithUserId: req.user.id },
    include: [
      {
        model: Note,
        as: "note",
        include: [{ model: User, as: "owner", attributes: ["id", "fullName", "email"] }],
      },
    ],
    order: [["createdAt", "DESC"]],
  });
  const items = shares
    .filter(({ note }) => note)
    .map(({ note, permission }) => ({
      ...note.toJSON(),
      permission,
    }));
  return send(res, 200, "Shared notes retrieved", { items });
}
async function getPublicNotes(_req, res) {
  const items = await Note.findAll({
    where: { visibility: "PUBLIC" },
    include: [{ model: User, as: "owner", attributes: ["id", "fullName"] }],
    order: [["updatedAt", "DESC"]],
  });
  return send(res, 200, "Public notes retrieved", { items });
}
async function searchNotes(req, res) {
  const items = await Note.findAll({
    where: { ownerId: req.user.id, title: { [Op.iLike]: `%${req.query.search || ""}%` } },
  });
  return send(res, 200, "Search completed", { items });
}
async function globalSearch(req, res) {
  const search = req.query.search || "";
  const matches = {
    [Op.or]: [{ title: { [Op.iLike]: `%${search}%` } }, { subject: { [Op.iLike]: `%${search}%` } }],
  };
  const [myNotes, receivedShares, publicNotes] = await Promise.all([
    Note.findAll({
      where: { ownerId: req.user.id, ...matches },
      order: [["updatedAt", "DESC"]],
      limit: 30,
    }),
    NoteShare.findAll({
      where: { sharedWithUserId: req.user.id },
      include: [
        {
          model: Note,
          as: "note",
          required: true,
          where: matches,
          include: [{ model: User, as: "owner", attributes: ["id", "fullName"] }],
        },
      ],
      order: [["createdAt", "DESC"]],
      limit: 30,
    }),
    Note.findAll({
      where: {
        visibility: "PUBLIC",
        ownerId: { [Op.ne]: req.user.id },
        ...matches,
      },
      include: [{ model: User, as: "owner", attributes: ["id", "fullName"] }],
      order: [["updatedAt", "DESC"]],
      limit: 30,
    }),
  ]);

  const sharedNotes = receivedShares
    .filter((share) => share.note)
    .map((share) => ({
      ...share.note.toJSON(),
      permission: share.permission,
    }));
  const sharedIds = new Set(sharedNotes.map((note) => note.id));

  return send(res, 200, "Global search completed", {
    query: search,
    myNotes,
    sharedNotes,
    publicNotes: publicNotes.filter((note) => !sharedIds.has(note.id)),
  });
}
module.exports = {
  createNote,
  getMyNotes,
  getNoteById,
  updateNote,
  deleteNote,
  getSharedNotes,
  getPublicNotes,
  searchNotes,
  globalSearch,
};
