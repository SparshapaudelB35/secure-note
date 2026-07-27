const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const { decrypt, encrypt } = require("../utils/encryption");

const Note = sequelize.define(
  "Note",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    title: { type: DataTypes.STRING(250), allowNull: false },
    subject: DataTypes.STRING(150),
    content: {
      type: DataTypes.TEXT,
      get() {
        return decrypt(this.getDataValue("content"));
      },
      set(value) {
        this.setDataValue("content", encrypt(value));
      },
    },
    visibility: {
      type: DataTypes.ENUM("PRIVATE", "SHARED", "PUBLIC"),
      defaultValue: "PRIVATE",
      allowNull: false,
    },
    fileOriginalName: DataTypes.STRING(255),
    fileStoredName: DataTypes.STRING(255),
    filePath: DataTypes.STRING(500),
    fileMimeType: DataTypes.STRING(100),
    fileSize: DataTypes.INTEGER,
    ownerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "users", key: "id" },
      onDelete: "CASCADE",
    },
  },
  {
    tableName: "notes",
    indexes: [{ fields: ["ownerId"] }, { fields: ["visibility"] }, { fields: ["updatedAt"] }],
  },
);

module.exports = Note;
