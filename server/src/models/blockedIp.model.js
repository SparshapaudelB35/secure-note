const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const BlockedIp = sequelize.define(
  "BlockedIp",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    ipAddress: { type: DataTypes.STRING(45), allowNull: false, unique: true },
    reason: { type: DataTypes.STRING(1000), allowNull: false },
    blockedUntil: DataTypes.DATE,
    isPermanent: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  {
    tableName: "blocked_ips",
    indexes: [{ unique: true, fields: ["ipAddress"] }, { fields: ["blockedUntil"] }],
  },
);

module.exports = BlockedIp;
