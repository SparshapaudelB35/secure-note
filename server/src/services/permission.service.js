const { Note, NoteShare } = require("../models");
async function getNotePermission(noteId, userId) {
  const note = await Note.findByPk(noteId);
  if (!note) return { note: null, permission: null };
  if (note.ownerId === userId) return { note, permission: "OWNER" };
  const share = await NoteShare.findOne({ where: { noteId, sharedWithUserId: userId } });
  return { note, permission: share?.permission || null };
}

const canViewNote = (permission, visibility) =>
  ["OWNER", "EDITOR", "VIEWER"].includes(permission) || visibility === "PUBLIC";
const canEditNote = (permission) => ["OWNER", "EDITOR"].includes(permission);
const canDeleteNote = (permission) => permission === "OWNER";
const canShareNote = (permission) => permission === "OWNER";
const canDownloadFile = canViewNote;

module.exports = {
  getNotePermission,
  canViewNote,
  canEditNote,
  canDeleteNote,
  canShareNote,
  canDownloadFile,
};
