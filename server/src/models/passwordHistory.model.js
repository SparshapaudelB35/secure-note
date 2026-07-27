const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const PasswordHistory = sequelize.define(
  "PasswordHistory",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "users", key: "id" },
      onDelete: "CASCADE",
    },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
  },
  {
    tableName: "password_history",
    updatedAt: false,
    indexes: [{ fields: ["userId", "createdAt"] }],
  },
);

module.exports = PasswordHistory;
