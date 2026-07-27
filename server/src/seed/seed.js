require("dotenv").config();

const bcrypt = require("bcrypt");
const { sequelize, User } = require("../models");

const requiredVariables = ["ADMIN_NAME", "ADMIN_EMAIL", "ADMIN_PASSWORD"];

function validateConfiguration() {
  const missing = requiredVariables.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Missing required admin environment variables: ${missing.join(", ")}`);
  }

  const password = process.env.ADMIN_PASSWORD;
  const strongPassword =
    password.length >= 12 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password);

  if (!strongPassword) {
    throw new Error(
      "ADMIN_PASSWORD must contain at least 12 characters, uppercase, lowercase, number, and symbol",
    );
  }
}

async function seedAdmin() {
  validateConfiguration();
  await sequelize.authenticate();

  const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
  const existingUser = await User.findOne({ where: { email } });

  if (existingUser) {
    await existingUser.update({
      fullName: process.env.ADMIN_NAME.trim(),
      passwordHash: await bcrypt.hash(
        process.env.ADMIN_PASSWORD,
        Number(process.env.BCRYPT_ROUNDS || 12),
      ),
      role: "ADMIN",
      status: "ACTIVE",
      forcePasswordReset: false,
      failedLoginCount: 0,
      lockedUntil: null,
    });
    console.log(`Existing account "${email}" promoted to administrator`);
    return;
  }

  await User.create({
    fullName: process.env.ADMIN_NAME.trim(),
    email,
    passwordHash: await bcrypt.hash(
      process.env.ADMIN_PASSWORD,
      Number(process.env.BCRYPT_ROUNDS || 12),
    ),
    role: "ADMIN",
    status: "ACTIVE",
    mfaEnabled: true,
  });
  console.log(`Administrator account "${email}" created`);
}

seedAdmin()
  .catch((error) => {
    console.error("Unable to seed administrator:", error.message);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
