const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const User = sequelize.define(
  "User",
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    fullName: { type: DataTypes.STRING(120), allowNull: false },
    email: {
      type: DataTypes.STRING(320),
      allowNull: false,
      unique: true,
      set(value) {
        this.setDataValue("email", value.trim().toLowerCase());
      },
    },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM("STUDENT", "ADMIN"), defaultValue: "STUDENT", allowNull: false },
    status: {
      type: DataTypes.ENUM("ACTIVE", "LOCKED", "SUSPENDED"),
      defaultValue: "ACTIVE",
      allowNull: false,
    },
    institution: DataTypes.STRING(200),
    course: DataTypes.STRING(200),
    bio: DataTypes.STRING(1000),
    avatarPath: DataTypes.STRING(500),
    notificationPreference: { type: DataTypes.STRING(50), defaultValue: "EMAIL" },
    failedLoginCount: { type: DataTypes.INTEGER, defaultValue: 0 },
    lockedUntil: DataTypes.DATE,
    mfaEnabled: { type: DataTypes.BOOLEAN, defaultValue: true },
    forcePasswordReset: { type: DataTypes.BOOLEAN, defaultValue: false },
    lastLoginAt: DataTypes.DATE,
    passwordChangedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    tableName: "users",
    defaultScope: { attributes: { exclude: ["passwordHash"] } },
    scopes: { withPassword: { attributes: { include: ["passwordHash"] } } },
    indexes: [
      { unique: true, fields: ["email"] },
      { fields: ["role"] },
      { fields: ["status"] },
      { fields: ["createdAt"] },
    ],
  },
);

module.exports = User;
