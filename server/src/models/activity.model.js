const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Activity = sequelize.define(
  "Activity",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: "users", key: "id" },
      onDelete: "SET NULL",
    },
    action: { type: DataTypes.STRING(100), allowNull: false },
    description: DataTypes.STRING(1000),
    resourceType: DataTypes.STRING(100),
    resourceId: DataTypes.UUID,
    ipAddress: DataTypes.STRING(45),
    userAgent: DataTypes.STRING(500),
    metadata: DataTypes.JSONB,
  },
  {
    tableName: "activities",
    updatedAt: false,
    indexes: [{ fields: ["userId"] }, { fields: ["action"] }, { fields: ["createdAt"] }],
  },
);

module.exports = Activity;
