const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Notification = sequelize.define(
  "Notification",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "users", key: "id" },
      onDelete: "CASCADE",
    },
    type: { type: DataTypes.STRING(60), allowNull: false },
    title: { type: DataTypes.STRING(160), allowNull: false },
    message: { type: DataTypes.STRING(500), allowNull: false },
    link: DataTypes.STRING(500),
    metadata: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    readAt: DataTypes.DATE,
  },
  {
    tableName: "notifications",
    indexes: [{ fields: ["userId", "readAt", "createdAt"] }, { fields: ["createdAt"] }],
  },
);

module.exports = Notification;
