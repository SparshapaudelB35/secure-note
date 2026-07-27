const { createCipheriv, createDecipheriv, createHash, randomBytes } = require("node:crypto");

const prefix = "enc:v1:";

function getKey() {
  const configured = process.env.DATA_ENCRYPTION_KEY;
  if (configured && /^[a-fA-F0-9]{64}$/.test(configured)) return Buffer.from(configured, "hex");
  if (process.env.NODE_ENV !== "production" && process.env.JWT_SECRET) {
    return createHash("sha256").update(process.env.JWT_SECRET).digest();
  }
  return null;
}

function encrypt(value) {
  if (!value || String(value).startsWith(prefix)) return value;
  const key = getKey();
  if (!key) return value;
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(String(value), "utf8"), cipher.final()]);
  return `${prefix}${iv.toString("base64")}:${cipher
    .getAuthTag()
    .toString("base64")}:${encrypted.toString("base64")}`;
}

function decrypt(value) {
  if (!value || !String(value).startsWith(prefix)) return value;
  const key = getKey();
  if (!key) throw new Error("Data encryption key is unavailable");
  const [iv, tag, encrypted] = String(value).slice(prefix.length).split(":");
  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "base64"));
  decipher.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(encrypted, "base64")),
    decipher.final(),
  ]).toString("utf8");
}

module.exports = { decrypt, encrypt };
