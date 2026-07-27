const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const NoteShare = sequelize.define(
  "NoteShare",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    noteId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "notes", key: "id" },
      onDelete: "CASCADE",
    },
    sharedWithUserId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "users", key: "id" },
      onDelete: "CASCADE",
    },
    permission: {
      type: DataTypes.ENUM("VIEWER", "EDITOR"),
      defaultValue: "VIEWER",
      allowNull: false,
    },
  },
  {
    tableName: "note_shares",
    indexes: [
      { unique: true, fields: ["noteId", "sharedWithUserId"] },
      { fields: ["sharedWithUserId"] },
    ],
  },
);

module.exports = NoteShare;
