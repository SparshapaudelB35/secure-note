const sequelize = require("../config/database");
const Activity = require("./activity.model");
const BlockedIp = require("./blockedIp.model");
const Note = require("./note.model");
const NoteShare = require("./noteShare.model");
const Notification = require("./notification.model");
const Otp = require("./otp.model");
const PasswordHistory = require("./passwordHistory.model");
const PasswordReset = require("./passwordReset.model");
const SecurityAlert = require("./securityAlert.model");
const Session = require("./session.model");
const User = require("./user.model");

User.hasMany(Note, { foreignKey: "ownerId", as: "notes", onDelete: "CASCADE" });
Note.belongsTo(User, { foreignKey: "ownerId", as: "owner" });
User.hasMany(NoteShare, {
  foreignKey: "sharedWithUserId",
  as: "receivedShares",
  onDelete: "CASCADE",
});
Note.hasMany(NoteShare, { foreignKey: "noteId", as: "shares", onDelete: "CASCADE" });
NoteShare.belongsTo(Note, { foreignKey: "noteId", as: "note" });
NoteShare.belongsTo(User, { foreignKey: "sharedWithUserId", as: "sharedWithUser" });
User.hasMany(Notification, {
  foreignKey: "userId",
  as: "notifications",
  onDelete: "CASCADE",
});
Notification.belongsTo(User, { foreignKey: "userId", as: "user" });
User.hasMany(Otp, { foreignKey: "userId", as: "otpCodes", onDelete: "CASCADE" });
Otp.belongsTo(User, { foreignKey: "userId", as: "user" });
User.hasMany(PasswordReset, { foreignKey: "userId", as: "passwordResets", onDelete: "CASCADE" });
PasswordReset.belongsTo(User, { foreignKey: "userId", as: "user" });
User.hasMany(PasswordHistory, { foreignKey: "userId", as: "passwordHistory", onDelete: "CASCADE" });
PasswordHistory.belongsTo(User, { foreignKey: "userId", as: "user" });
User.hasMany(Activity, { foreignKey: "userId", as: "activities", onDelete: "SET NULL" });
Activity.belongsTo(User, { foreignKey: "userId", as: "user" });
User.hasMany(SecurityAlert, { foreignKey: "userId", as: "securityAlerts", onDelete: "SET NULL" });
SecurityAlert.belongsTo(User, { foreignKey: "userId", as: "user" });
User.hasMany(Session, { foreignKey: "userId", as: "sessions", onDelete: "CASCADE" });
Session.belongsTo(User, { foreignKey: "userId", as: "user" });

module.exports = {
  sequelize,
  User,
  Note,
  NoteShare,
  Notification,
  Otp,
  PasswordReset,
  PasswordHistory,
  Activity,
  SecurityAlert,
  BlockedIp,
  Session,
};
