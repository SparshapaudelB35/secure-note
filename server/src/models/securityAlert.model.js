const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const SecurityAlert = sequelize.define(
  "SecurityAlert",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: "users", key: "id" },
      onDelete: "SET NULL",
    },
    severity: { type: DataTypes.ENUM("LOW", "MEDIUM", "HIGH", "CRITICAL"), allowNull: false },
    status: { type: DataTypes.ENUM("OPEN", "REVIEWED", "RESOLVED"), defaultValue: "OPEN" },
    type: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.STRING(1000), allowNull: false },
    ipAddress: DataTypes.STRING(45),
    metadata: DataTypes.JSONB,
    comments: { type: DataTypes.JSONB, defaultValue: [] },
    reviewedAt: DataTypes.DATE,
    resolvedAt: DataTypes.DATE,
  },
  {
    tableName: "security_alerts",
    indexes: [{ fields: ["severity"] }, { fields: ["status"] }, { fields: ["createdAt"] }],
  },
);

module.exports = SecurityAlert;
