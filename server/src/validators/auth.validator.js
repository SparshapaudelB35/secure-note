const { z } = require("zod");

const password = z
  .string()
  .min(12, "Password must contain at least 12 characters")
  .max(128)
  .regex(/^[^\u0000-\u001f\u007f]+$/, "Password cannot contain control characters")
  .regex(/[a-z]/, "Password must contain a lowercase letter")
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/\d/, "Password must contain a number")
  .regex(/[^A-Za-z0-9]/, "Password must contain a symbol");

const matchingPasswords = (schema, passwordField, confirmationField) =>
  schema.refine((data) => data[passwordField] === data[confirmationField], {
    path: [confirmationField],
    message: "Passwords do not match",
  });

module.exports = {
  register: matchingPasswords(
    z
      .object({
        fullName: z.string().trim().min(2).max(120),
        email: z
          .email()
          .max(320)
          .transform((value) => value.toLowerCase()),
        password,
        confirmPassword: z.string(),
        acceptedTerms: z.literal(true),
        captchaToken: z.string().optional(),
      })
      .strict(),
    "password",
    "confirmPassword",
  ),
  login: z
    .object({
      email: z
        .email()
        .max(320)
        .transform((value) => value.toLowerCase()),
      password: z.string().min(1).max(128),
    })
    .strict(),
  passwordlessRequest: z
    .object({
      email: z
        .email()
        .max(320)
        .transform((value) => value.toLowerCase()),
    })
    .strict(),
  passwordlessVerify: z
    .object({
      email: z
        .email()
        .max(320)
        .transform((value) => value.toLowerCase()),
      code: z.string().regex(/^\d{6}$/),
    })
    .strict(),
  verifyMfa: z
    .object({
      email: z
        .email()
        .max(320)
        .transform((value) => value.toLowerCase()),
      code: z.string().regex(/^\d{6}$/),
    })
    .strict(),
  resendMfa: z
    .object({
      email: z
        .email()
        .max(320)
        .transform((value) => value.toLowerCase()),
    })
    .strict(),
  forgotPassword: z.object({ email: z.email().max(320) }).strict(),
  resetPassword: matchingPasswords(
    z
      .object({ token: z.string().min(32), newPassword: password, confirmPassword: z.string() })
      .strict(),
    "newPassword",
    "confirmPassword",
  ),
  changePassword: matchingPasswords(
    z
      .object({
        currentPassword: z.string().min(1).max(128),
        newPassword: password,
        confirmPassword: z.string(),
      })
      .strict(),
    "newPassword",
    "confirmPassword",
  ),
};
