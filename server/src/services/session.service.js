const { createHash, randomBytes } = require("node:crypto");
const { Op } = require("sequelize");
const { Session } = require("../models");
const generateToken = require("../utils/generateToken");

const sessionHours = () => Number(process.env.SESSION_MAX_AGE_HOURS || 12);
const hashUserAgent = (value = "") => createHash("sha256").update(value).digest("hex");
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: sessionHours() * 60 * 60 * 1000,
  path: "/",
});

async function createSession(request, response, user) {
  const expiresAt = new Date(Date.now() + sessionHours() * 60 * 60 * 1000);
  const session = await Session.create({
    userId: user.id,
    userAgentHash: hashUserAgent(request.get("user-agent")),
    ipAddress: request.ip,
    expiresAt,
  });
  const csrfToken = randomBytes(32).toString("hex");
  response.cookie(
    "token",
    generateToken({ userId: user.id, role: user.role, sessionId: session.id }),
    cookieOptions(),
  );
  response.cookie("csrfToken", csrfToken, {
    ...cookieOptions(),
    httpOnly: false,
  });
  return session;
}

async function revokeUserSessions(userId, exceptSessionId) {
  await Session.update(
    { revokedAt: new Date() },
    {
      where: {
        userId,
        revokedAt: null,
        ...(exceptSessionId && { id: { [Op.ne]: exceptSessionId } }),
      },
    },
  );
}

function clearSessionCookies(response) {
  response.clearCookie("token", cookieOptions());
  response.clearCookie("csrfToken", { ...cookieOptions(), httpOnly: false });
}

module.exports = {
  clearSessionCookies,
  createSession,
  hashUserAgent,
  revokeUserSessions,
};
