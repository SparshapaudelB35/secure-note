const { Activity } = require("../models");

const forbiddenMetadataKeys = new Set([
  "password",
  "passwordHash",
  "code",
  "codeHash",
  "token",
  "tokenHash",
  "jwt",
]);

function sanitizeMetadata(metadata = {}) {
  return Object.fromEntries(
    Object.entries(metadata).filter(([key]) => !forbiddenMetadataKeys.has(key)),
  );
}

function recordActivity({
  userId = null,
  action,
  description,
  resourceType,
  resourceId,
  ipAddress,
  userAgent,
  metadata,
}) {
  return Activity.create({
    userId,
    action,
    description,
    resourceType,
    resourceId,
    ipAddress,
    userAgent,
    metadata: sanitizeMetadata(metadata),
  });
}

module.exports = { recordActivity, sanitizeMetadata };
