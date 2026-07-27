const assert = require("node:assert/strict");
const { test } = require("node:test");
const csrf = require("../src/middleware/csrf.middleware");
const admin = require("../src/middleware/admin.middleware");
const { decrypt, encrypt } = require("../src/utils/encryption");

test("encrypted values do not expose plaintext and decrypt correctly", () => {
  process.env.JWT_SECRET = "development-test-secret-that-is-long-enough";
  const encrypted = encrypt("private study note");
  assert.notEqual(encrypted, "private study note");
  assert.equal(decrypt(encrypted), "private study note");
});

test("CSRF middleware accepts matching double-submit tokens", () => {
  let error;
  csrf(
    {
      method: "POST",
      cookies: { csrfToken: "known-token" },
      get: () => "known-token",
    },
    {},
    (value) => {
      error = value;
    },
  );
  assert.equal(error, undefined);
});

test("CSRF middleware rejects a missing token", () => {
  let error;
  csrf(
    { method: "DELETE", cookies: {}, get: () => undefined },
    {},
    (value) => {
      error = value;
    },
  );
  assert.equal(error.statusCode, 403);
});

test("CSRF middleware permits read-only requests", () => {
  let called = false;
  csrf({ method: "GET" }, {}, () => {
    called = true;
  });
  assert.equal(called, true);
});

test("RBAC permits an administrator", async () => {
  let error;
  await admin({ user: { role: "ADMIN" } }, {}, (value) => {
    error = value;
  });
  assert.equal(error, undefined);
});

test("RBAC rejects a student account", async () => {
  let error;
  await admin(
    { user: { id: "8f013f5f-7c66-4ba4-9128-a1fb68f24ff1", role: "STUDENT" }, ip: "127.0.0.1" },
    {},
    (value) => {
      error = value;
    },
  );
  assert.equal(error.statusCode, 403);
});
