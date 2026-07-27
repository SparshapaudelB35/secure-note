function validateSecurityConfiguration() {
  if (process.env.NODE_ENV !== "production") return;
  const errors = [];
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    errors.push("JWT_SECRET must contain at least 32 characters");
  }
  if (!/^[a-fA-F0-9]{64}$/.test(process.env.DATA_ENCRYPTION_KEY || "")) {
    errors.push("DATA_ENCRYPTION_KEY must be a 64-character hexadecimal key");
  }
  if (process.env.ENFORCE_HTTPS !== "true") errors.push("ENFORCE_HTTPS must be true");
  if (process.env.TRUST_PROXY !== "true") errors.push("TRUST_PROXY must be true");
  if (errors.length) throw new Error(`Unsafe production configuration: ${errors.join("; ")}`);
}

module.exports = validateSecurityConfiguration;
