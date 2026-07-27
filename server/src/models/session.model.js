const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Session = sequelize.define(
  "Session",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "users", key: "id" },
      onDelete: "CASCADE",
    },
    userAgentHash: { type: DataTypes.STRING(64), allowNull: false },
    ipAddress: DataTypes.STRING(45),
    expiresAt: { type: DataTypes.DATE, allowNull: false },
    lastSeenAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    revokedAt: DataTypes.DATE,
  },
  {
    tableName: "sessions",
    updatedAt: false,
    indexes: [{ fields: ["userId", "revokedAt"] }, { fields: ["expiresAt"] }],
  },
);

module.exports = Session;
