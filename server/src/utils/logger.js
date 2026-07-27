const sensitiveKeys = new Set([
  "password",
  "passwordHash",
  "code",
  "codeHash",
  "token",
  "tokenHash",
  "jwt",
  "authorization",
]);

function sanitize(value) {
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      sensitiveKeys.has(key) ? "[REDACTED]" : sanitize(item),
    ]),
  );
}

const write = (method, message, metadata) => {
  const output = metadata ? [message, sanitize(metadata)] : [message];
  console[method](...output);
};

module.exports = {
  info: (message, metadata) => write("info", message, metadata),
  warn: (message, metadata) => write("warn", message, metadata),
  error: (message, metadata) => write("error", message, metadata),
  sanitize,
};
