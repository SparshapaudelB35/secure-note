const { randomInt } = require("node:crypto");
const bcrypt = require("bcrypt");
const { Op } = require("sequelize");
const { Otp } = require("../models");

const generateOtp = () => String(randomInt(100000, 1000000));

async function createOtp(userId, purpose = "LOGIN_MFA") {
  await Otp.destroy({ where: { userId, purpose, usedAt: null } });
  const code = generateOtp();
  const record = await Otp.create({
    userId,
    purpose,
    codeHash: await bcrypt.hash(code, 10),
    expiresAt: new Date(Date.now() + Number(process.env.OTP_EXPIRY_MINUTES || 5) * 60000),
  });
  return { code, record };
}

async function verifyOtp(userId, code, purpose = "LOGIN_MFA") {
  const record = await Otp.findOne({
    where: {
      userId,
      purpose,
      usedAt: null,
      expiresAt: { [Op.gt]: new Date() },
    },
    order: [["createdAt", "DESC"]],
  });
  if (!record || record.attemptCount >= Number(process.env.MAX_OTP_ATTEMPTS || 5)) return false;
  const valid = await bcrypt.compare(code, record.codeHash);
  if (!valid) {
    await record.increment("attemptCount");
    return false;
  }
  await record.update({ usedAt: new Date() });
  return true;
}

module.exports = { generateOtp, createOtp, verifyOtp };
