const path = require("node:path");

module.exports = (user) => {
  const value = user?.toJSON ? user.toJSON() : { ...user };
  if (!value) return null;
  delete value.passwordHash;
  if (value.avatarPath) {
    value.avatarPath = `/uploads/avatars/${path.basename(value.avatarPath)}`;
  }
  return value;
};
