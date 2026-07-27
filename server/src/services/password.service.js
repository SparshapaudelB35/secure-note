const bcrypt = require("bcrypt");
const { PasswordHistory } = require("../models");
const ApiError = require("../utils/apiError");

async function assertPasswordNotReused(user, password) {
  const history = await PasswordHistory.findAll({
    where: { userId: user.id },
    order: [["createdAt", "DESC"]],
    limit: Number(process.env.PASSWORD_HISTORY_LIMIT || 5),
  });
  const hashes = [user.passwordHash, ...history.map((entry) => entry.passwordHash)];
  const comparisons = await Promise.all(hashes.map((hash) => bcrypt.compare(password, hash)));
  if (comparisons.some(Boolean)) {
    throw new ApiError(422, "Choose a password you have not used recently");
  }
}

function isPasswordExpired(user) {
  const maximumAgeDays = Number(process.env.PASSWORD_MAX_AGE_DAYS || 90);
  if (!maximumAgeDays || maximumAgeDays < 1) return false;
  const changedAt = user.passwordChangedAt || user.createdAt;
  return Date.now() - new Date(changedAt).getTime() > maximumAgeDays * 24 * 60 * 60 * 1000;
}

module.exports = { assertPasswordNotReused, isPasswordExpired };
