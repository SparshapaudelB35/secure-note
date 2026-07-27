const jwt = require("jsonwebtoken");
const { Session, User } = require("../models");
const { hashUserAgent } = require("../services/session.service");
const ApiError = require("../utils/apiError");

async function authMiddleware(request, _response, next) {
  try {
    const token = request.cookies?.token;
    if (!token) throw new ApiError(401, "Authentication required");
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const session = await Session.findOne({
      where: { id: payload.sessionId, userId: payload.userId },
    });
    if (!session || session.revokedAt || new Date(session.expiresAt) <= new Date()) {
      throw new ApiError(401, "Session expired");
    }
    if (
      process.env.SESSION_BIND_USER_AGENT !== "false" &&
      session.userAgentHash !== hashUserAgent(request.get("user-agent"))
    ) {
      await session.update({ revokedAt: new Date() });
      throw new ApiError(401, "Session validation failed");
    }
    const user = await User.findByPk(payload.userId);
    if (!user || user.status !== "ACTIVE") throw new ApiError(401, "Authentication required");
    request.user = user;
    request.session = session;
    if (Date.now() - new Date(session.lastSeenAt).getTime() > 5 * 60 * 1000) {
      await session.update({ lastSeenAt: new Date() });
    }
    next();
  } catch (error) {
    next(error instanceof ApiError ? error : new ApiError(401, "Authentication required"));
  }
}

module.exports = authMiddleware;
