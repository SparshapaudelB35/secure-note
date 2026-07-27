const assert = require("node:assert/strict");
const { readdirSync, readFileSync, statSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const authSchemas = require("../src/validators/auth.validator");
const commonSchemas = require("../src/validators/common.validator");
const noteSchemas = require("../src/validators/note.validator");
const shareSchemas = require("../src/validators/share.validator");
const userSchemas = require("../src/validators/user.validator");
const {
  canDeleteNote,
  canEditNote,
  canShareNote,
  canViewNote,
} = require("../src/services/permission.service");

const validPassword = "Correct-Horse-9-Battery";
const validRegistration = {
  fullName: "Security Tester",
  email: "tester@example.com",
  password: validPassword,
  confirmPassword: validPassword,
  acceptedTerms: true,
};

test("authentication schemas reject injection-shaped and malformed credentials", () => {
  const maliciousEmails = [
    "' OR 1=1--",
    "admin@example.com%00",
    "a@b.com\r\nX-Injected: true",
    "<script>alert(1)</script>@example.com",
    `${"a".repeat(400)}@example.com`,
  ];
  for (const email of maliciousEmails) {
    assert.equal(authSchemas.login.safeParse({ email, password: "anything" }).success, false);
  }
});

test("registration rejects mass assignment and strips prototype-pollution properties", () => {
  const unknownRole = { ...validRegistration, role: "ADMIN" };
  const polluted = JSON.parse(
    `{"fullName":"Security Tester","email":"tester@example.com","password":"${validPassword}","confirmPassword":"${validPassword}","acceptedTerms":true,"__proto__":{"role":"ADMIN"}}`,
  );
  assert.equal(authSchemas.register.safeParse(unknownRole).success, false);
  const result = authSchemas.register.safeParse(polluted);
  assert.equal(result.success, true);
  assert.equal(result.data.role, undefined);
  assert.equal(result.data.__proto__.role, undefined);
  assert.equal({}.role, undefined);
});

test("password policy rejects boundary and complexity fuzz cases", () => {
  const candidates = [
    "",
    "short",
    "alllowercase123!",
    "ALLUPPERCASE123!",
    "NoNumbersIncluded!",
    "NoSymbolsIncluded123",
    "A1!".padEnd(129, "x"),
    "\u0000A-valid-looking-Password9!",
  ];
  for (const password of candidates) {
    const result = authSchemas.register.safeParse({
      ...validRegistration,
      password,
      confirmPassword: password,
    });
    assert.equal(result.success, false, `Unexpectedly accepted password: ${JSON.stringify(password)}`);
  }
});

test("note schemas enforce sizes enums pagination and strict fields", () => {
  const cases = [
    { title: "" },
    { title: "x".repeat(251) },
    { title: "Valid", content: "x".repeat(100001) },
    { title: "Valid", visibility: "ADMIN_ONLY" },
    { title: "Valid", ownerId: "8f013f5f-7c66-4ba4-9128-a1fb68f24ff1" },
  ];
  for (const payload of cases) assert.equal(noteSchemas.createNote.safeParse(payload).success, false);
  for (const limit of ["0", "-1", "101", "1.5", "Infinity", "NaN"]) {
    assert.equal(noteSchemas.noteQuery.safeParse({ limit }).success, false);
  }
});

test("profile and import schemas constrain mass assignment and resource use", () => {
  assert.equal(
    userSchemas.updateProfile.safeParse({ role: "ADMIN", status: "ACTIVE" }).success,
    false,
  );
  assert.equal(
    userSchemas.updateProfile.safeParse({ bio: "x".repeat(1001) }).success,
    false,
  );
  assert.equal(
    userSchemas.importData.safeParse({
      notes: Array.from({ length: 501 }, () => ({ title: "Valid" })),
    }).success,
    false,
  );
});

test("UUID and sharing fuzz inputs are rejected", () => {
  const invalidIds = [
    "",
    "../admin",
    "%2e%2e%2fadmin",
    "' OR 1=1--",
    "00000000-0000-0000-0000-000000000000<script>",
  ];
  for (const id of invalidIds) {
    assert.equal(commonSchemas.uuidParams.safeParse({ id }).success, false);
  }
  assert.equal(
    shareSchemas.shareNote.safeParse({
      email: "student@example.com",
      permission: "OWNER",
    }).success,
    false,
  );
});

test("authorization matrix enforces least privilege", () => {
  assert.equal(canViewNote(null, "PRIVATE"), false);
  assert.equal(canViewNote("VIEWER", "PRIVATE"), true);
  assert.equal(canEditNote("VIEWER"), false);
  assert.equal(canEditNote("EDITOR"), true);
  assert.equal(canDeleteNote("EDITOR"), false);
  assert.equal(canDeleteNote("OWNER"), true);
  assert.equal(canShareNote("EDITOR"), false);
  assert.equal(canShareNote("OWNER"), true);
});

test("route ordering applies authentication RBAC rate limits and CSRF", () => {
  const adminRoutes = readFileSync(
    path.resolve(__dirname, "../src/routes/admin.routes.js"),
    "utf8",
  );
  assert.match(adminRoutes, /router\.use\(auth,\s*admin,\s*sensitiveLimiter,\s*csrf\)/);
  const noteRoutes = readFileSync(
    path.resolve(__dirname, "../src/routes/note.routes.js"),
    "utf8",
  );
  assert.match(noteRoutes, /router\.use\(auth,\s*sensitiveLimiter,\s*csrf\)/);
});

test("session cookies use hardened attributes and explicit lifetime", () => {
  const source = readFileSync(
    path.resolve(__dirname, "../src/services/session.service.js"),
    "utf8",
  );
  assert.match(source, /httpOnly:\s*true/);
  assert.match(source, /sameSite:\s*"strict"/);
  assert.match(source, /secure:\s*process\.env\.NODE_ENV === "production"/);
  assert.match(source, /maxAge:/);
  assert.match(source, /sessionId/);
});

function sourceFiles(directory) {
  return readdirSync(directory).flatMap((entry) => {
    const target = path.join(directory, entry);
    return statSync(target).isDirectory()
      ? sourceFiles(target)
      : /\.(js|jsx)$/.test(entry)
        ? [target]
        : [];
  });
}

test("client source avoids direct HTML and dynamic-code execution sinks", () => {
  const clientSource = sourceFiles(path.resolve(__dirname, "../../client/src"))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  assert.doesNotMatch(clientSource, /dangerouslySetInnerHTML/);
  assert.doesNotMatch(clientSource, /\.innerHTML\s*=/);
  assert.doesNotMatch(clientSource, /\beval\s*\(/);
  assert.doesNotMatch(clientSource, /new\s+Function\s*\(/);
  assert.doesNotMatch(clientSource, /localStorage\.setItem\([^,]*(token|jwt)/i);
});
