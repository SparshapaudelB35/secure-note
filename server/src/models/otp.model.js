const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Otp = sequelize.define(
  "Otp",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "users", key: "id" },
      onDelete: "CASCADE",
    },
    codeHash: { type: DataTypes.STRING, allowNull: false },
    purpose: {
      type: DataTypes.ENUM("LOGIN_MFA", "PASSWORD_RESET", "EMAIL_VERIFICATION"),
      allowNull: false,
    },
    expiresAt: { type: DataTypes.DATE, allowNull: false },
    usedAt: DataTypes.DATE,
    attemptCount: { type: DataTypes.INTEGER, defaultValue: 0, allowNull: false },
  },
  { tableName: "otp_codes", updatedAt: false, indexes: [{ fields: ["userId", "expiresAt"] }] },
);

module.exports = Otp;
