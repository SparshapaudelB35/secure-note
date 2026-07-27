const { createHash, randomBytes } = require("node:crypto");
const bcrypt = require("bcrypt");
const { Op } = require("sequelize");
const { Otp, PasswordHistory, PasswordReset, User } = require("../models");
const ApiError = require("../utils/apiError");
const { sendOtpEmail, sendPasswordResetEmail } = require("../services/email.service");
const { createOtp, verifyOtp } = require("../services/otp.service");
const { recordActivity } = require("../services/activity.service");
const { createSecurityAlert } = require("../services/security.service");
const safeUser = require("../utils/safeUser");
const { assertPasswordNotReused, isPasswordExpired } = require("../services/password.service");
const {
  clearSessionCookies,
  createSession,
  revokeUserSessions,
} = require("../services/session.service");

const send = (res, status, message, data = {}) =>
  res.status(status).json({ success: true, message, data });
async function register(req, res) {
  const { fullName, email, password, confirmPassword, acceptedTerms } = req.body;
  if (!acceptedTerms || password !== confirmPassword)
    throw new ApiError(422, "Registration details are invalid");
  if (await User.findOne({ where: { email: email.toLowerCase() } }))
    throw new ApiError(
      409,
      "An account with this email already exists. Sign in or use a different email address.",
    );
  const user = await User.create({
    fullName,
    email,
    passwordHash: await bcrypt.hash(password, Number(process.env.BCRYPT_ROUNDS || 12)),
    status: "LOCKED",
  });
  try {
    const { code } = await createOtp(user.id, "EMAIL_VERIFICATION");
    await sendOtpEmail(user.email, code);
  } catch (error) {
    await user.destroy().catch(() => {});
    throw new ApiError(503, "Unable to send the verification code. Please try again.");
  }
  await recordActivity({
    userId: user.id,
    action: "USER_REGISTERED",
    description: "User registered and verification code sent",
    resourceType: "USER",
    resourceId: user.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent"),
  });
  return send(res, 201, "Account created. Check your email for the verification code.", {
    email: user.email,
  });
}
async function login(req, res) {
  const user = await User.scope("withPassword").findOne({
    where: { email: req.body.email.toLowerCase() },
  });
  const passwordMatches = user ? await bcrypt.compare(req.body.password, user.passwordHash) : false;
  const pendingEmailVerification =
    user && passwordMatches
      ? await Otp.findOne({
          where: {
            userId: user.id,
            purpose: "EMAIL_VERIFICATION",
            usedAt: null,
          },
        })
      : null;
  if (pendingEmailVerification) {
    throw new ApiError(403, "Email verification required before signing in");
  }
  if (!user || !passwordMatches || user.status !== "ACTIVE") {
    if (user && !passwordMatches) {
      const failedLoginCount = user.failedLoginCount + 1;
      const shouldLock = failedLoginCount >= Number(process.env.MAX_LOGIN_ATTEMPTS || 5);
      await user.update({
        failedLoginCount,
        ...(shouldLock && {
          status: "LOCKED",
          lockedUntil: new Date(Date.now() + 30 * 60 * 1000),
        }),
      });
      await recordActivity({
        userId: user.id,
        action: shouldLock ? "ACCOUNT_LOCKED" : "LOGIN_FAILURE",
        description: shouldLock
          ? "Account locked after repeated login failures"
          : "Invalid login attempt",
        resourceType: "USER",
        resourceId: user.id,
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
      });
      if (shouldLock) {
        await createSecurityAlert({
          userId: user.id,
          severity: "HIGH",
          type: "MULTIPLE_FAILED_LOGINS",
          description: "Account locked after repeated failed login attempts",
          ipAddress: req.ip,
        });
      }
    }
    throw new ApiError(401, "Invalid email or password");
  }
  if (user.forcePasswordReset) {
    throw new ApiError(403, "Password reset required. Use the forgot password option.");
  }
  if (isPasswordExpired(user)) {
    await user.update({ forcePasswordReset: true });
    throw new ApiError(403, "Your password has expired. Use forgot password to replace it.");
  }
  await user.update({ failedLoginCount: 0, lastLoginAt: new Date() });
  await recordActivity({
    userId: user.id,
    action: "LOGIN_SUCCESS",
    description: "User signed in successfully",
    resourceType: "USER",
    resourceId: user.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent"),
  });
  await createSession(req, res, user);
  return send(res, 200, "Authentication successful", { user: safeUser(user) });
}
const getCurrentUser = (req, res) =>
  send(res, 200, "Current user retrieved", { user: safeUser(req.user) });
const logout = async (req, res) => {
  await req.session.update({ revokedAt: new Date() });
  clearSessionCookies(res);
  return send(res, 200, "Logged out");
};
async function requestPasswordless(req, res) {
  const user = await User.findOne({
    where: { email: req.body.email.toLowerCase(), status: "ACTIVE" },
  });
  if (user) {
    const { code } = await createOtp(user.id, "LOGIN_MFA");
    await sendOtpEmail(user.email, code).catch(() => {});
  }
  return send(res, 200, "If the account is eligible, a sign-in code has been sent");
}
async function verifyPasswordless(req, res) {
  const user = await User.findOne({
    where: { email: req.body.email.toLowerCase(), status: "ACTIVE" },
  });
  const verified = user && (await verifyOtp(user.id, req.body.code, "LOGIN_MFA"));
  if (!verified) throw new ApiError(422, "The sign-in code is invalid or expired");
  await user.update({ failedLoginCount: 0, lastLoginAt: new Date() });
  await createSession(req, res, user);
  await recordActivity({
    userId: user.id,
    action: "LOGIN_SUCCESS",
    description: "User signed in with a one-time code",
    resourceType: "USER",
    resourceId: user.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent"),
  });
  return send(res, 200, "Authentication successful", { user: safeUser(user) });
}
async function verifyMfa(req, res) {
  const user = await User.findOne({ where: { email: req.body.email } });
  if (!user) throw new ApiError(422, "The verification code is invalid or expired");
  const verified = await verifyOtp(user.id, req.body.code, "EMAIL_VERIFICATION");
  if (!verified) {
    await recordActivity({
      userId: user.id,
      action: "OTP_FAILURE",
      description: "Invalid or expired registration verification code",
      resourceType: "USER",
      resourceId: user.id,
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
    });
    await createSecurityAlert({
      userId: user.id,
      severity: "MEDIUM",
      type: "OTP_FAILURE",
      description: "Invalid or expired registration verification code submitted",
      ipAddress: req.ip,
    });
    throw new ApiError(422, "The verification code is invalid or expired");
  }
  await user.update({ status: "ACTIVE" });
  return send(res, 200, "Account verified successfully");
}
async function resendMfa(req, res) {
  const user = await User.findOne({ where: { email: req.body.email } });
  const pendingVerification = user
    ? await Otp.findOne({
        where: {
          userId: user.id,
          purpose: "EMAIL_VERIFICATION",
          usedAt: null,
        },
      })
    : null;
  if (user && (user.status === "LOCKED" || pendingVerification)) {
    const { code } = await createOtp(user.id, "EMAIL_VERIFICATION");
    await sendOtpEmail(user.email, code);
  }
  return send(res, 200, "If verification is pending, a new code has been sent");
}
async function forgotPassword(req, res) {
  const user = await User.findOne({ where: { email: req.body.email.toLowerCase() } });
  if (user) {
    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    await PasswordReset.destroy({ where: { userId: user.id, usedAt: null } });
    await PasswordReset.create({
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    });
    await sendPasswordResetEmail(user.email, token).catch(() => {});
  }
  return send(res, 200, "If the account exists, reset instructions will be sent");
}
async function resetPassword(req, res) {
  const tokenHash = createHash("sha256").update(req.body.token).digest("hex");
  const reset = await PasswordReset.findOne({
    where: {
      tokenHash,
      usedAt: null,
      expiresAt: { [Op.gt]: new Date() },
    },
  });
  if (!reset) throw new ApiError(422, "Reset token is invalid or expired");
  const user = await User.scope("withPassword").findByPk(reset.userId);
  if (!user) throw new ApiError(422, "Reset token is invalid or expired");
  await assertPasswordNotReused(user, req.body.newPassword);
  await PasswordHistory.create({ userId: user.id, passwordHash: user.passwordHash });
  await user.update({
    passwordHash: await bcrypt.hash(req.body.newPassword, Number(process.env.BCRYPT_ROUNDS || 12)),
    passwordChangedAt: new Date(),
    forcePasswordReset: false,
    failedLoginCount: 0,
    lockedUntil: null,
    status: "ACTIVE",
  });
  await reset.update({ usedAt: new Date() });
  await revokeUserSessions(user.id);
  await recordActivity({
    userId: user.id,
    action: "PASSWORD_CHANGED",
    description: "Password reset completed",
    resourceType: "USER",
    resourceId: user.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent"),
  });
  return send(res, 200, "Password reset successfully");
}
async function changePassword(req, res) {
  const user = await User.scope("withPassword").findByPk(req.user.id);
  if (!(await bcrypt.compare(req.body.currentPassword, user.passwordHash))) {
    throw new ApiError(422, "Current password is incorrect");
  }
  await assertPasswordNotReused(user, req.body.newPassword);
  await PasswordHistory.create({ userId: user.id, passwordHash: user.passwordHash });
  await user.update({
    passwordHash: await bcrypt.hash(req.body.newPassword, Number(process.env.BCRYPT_ROUNDS || 12)),
    passwordChangedAt: new Date(),
    forcePasswordReset: false,
  });
  await revokeUserSessions(user.id, req.session.id);
  await recordActivity({
    userId: user.id,
    action: "PASSWORD_CHANGED",
    description: "User changed their password",
    resourceType: "USER",
    resourceId: user.id,
    ipAddress: req.ip,
    userAgent: req.get("user-agent"),
  });
  return send(res, 200, "Password changed");
}
module.exports = {
  register,
  login,
  requestPasswordless,
  verifyPasswordless,
  verifyMfa,
  resendMfa,
  forgotPassword,
  resetPassword,
  changePassword,
  logout,
  getCurrentUser,
};
