const { readdir, unlink } = require("node:fs/promises");
const path = require("node:path");
const { Op, QueryTypes } = require("sequelize");
const {
  sequelize,
  Activity,
  BlockedIp,
  Note,
  NoteShare,
  Otp,
  SecurityAlert,
  User,
} = require("../models");
const { recordActivity } = require("../services/activity.service");
const { revokeUserSessions } = require("../services/session.service");
const ApiError = require("../utils/apiError");
const safeUser = require("../utils/safeUser");

const publicUserAttributes = [
  "id",
  "fullName",
  "email",
  "role",
  "status",
  "institution",
  "course",
  "avatarPath",
  "failedLoginCount",
  "lockedUntil",
  "mfaEnabled",
  "forcePasswordReset",
  "lastLoginAt",
  "createdAt",
  "updatedAt",
];

const startOfToday = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

function auditAdmin(request, action, description, resourceType, resourceId, metadata) {
  return recordActivity({
    userId: request.user.id,
    action,
    description,
    resourceType,
    resourceId,
    ipAddress: request.ip,
    userAgent: request.get("user-agent"),
    metadata,
  });
}

async function getUsers(req, res) {
  const search = req.query.search?.trim();
  const where = {
    role: "STUDENT",
    ...(search && {
      [Op.or]: [
        { fullName: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
      ],
    }),
  };
  const users = await User.findAll({
    where,
    attributes: publicUserAttributes,
    order: [["createdAt", "DESC"]],
  });
  return res.json({
    success: true,
    message: "Users retrieved",
    data: { users: users.map(safeUser) },
  });
}

async function getUserById(req, res) {
  const user = await User.findByPk(req.params.id, { attributes: publicUserAttributes });
  if (!user) throw new ApiError(404, "User not found");
  return res.json({ success: true, message: "User retrieved", data: { user: safeUser(user) } });
}

async function updateUserStatus(req, res) {
  if (req.params.id === req.user.id)
    throw new ApiError(422, "You cannot change your own administrator status");
  const user = await User.findByPk(req.params.id);
  if (!user) throw new ApiError(404, "User not found");
  if (req.body.status === "ACTIVE") {
    const pendingVerification = await Otp.findOne({
      where: {
        userId: user.id,
        purpose: "EMAIL_VERIFICATION",
        usedAt: null,
      },
    });
    if (pendingVerification) {
      throw new ApiError(422, "The user must verify their email before activation");
    }
  }
  await user.update({
    status: req.body.status,
    ...(req.body.status === "ACTIVE" && { lockedUntil: null }),
  });
  if (req.body.status !== "ACTIVE") await revokeUserSessions(user.id);
  await auditAdmin(
    req,
    "ADMIN_USER_STATUS_CHANGED",
    `Account status changed to ${req.body.status}`,
    "USER",
    user.id,
    { status: req.body.status },
  );
  return res.json({ success: true, message: "Status updated", data: { user: safeUser(user) } });
}

async function recoverUserAccount(req, res) {
  if (req.params.id === req.user.id)
    throw new ApiError(422, "Use a separate administrator for self-recovery actions");
  const user = await User.findByPk(req.params.id);
  if (!user) throw new ApiError(404, "User not found");
  const updates = {
    RESET_FAILED_LOGINS: { failedLoginCount: 0 },
    UNLOCK_ACCOUNT: { status: "ACTIVE", lockedUntil: null, failedLoginCount: 0 },
    DISABLE_MFA: { mfaEnabled: false },
    FORCE_PASSWORD_RESET: { forcePasswordReset: true },
  };
  await user.update(updates[req.body.action]);
  if (["DISABLE_MFA", "FORCE_PASSWORD_RESET"].includes(req.body.action)) {
    await revokeUserSessions(user.id);
  }
  await auditAdmin(
    req,
    `ADMIN_${req.body.action}`,
    `Administrator performed ${req.body.action.toLowerCase().replaceAll("_", " ")}`,
    "USER",
    user.id,
  );
  return res.json({
    success: true,
    message: "Account recovery action completed",
    data: { user: safeUser(user) },
  });
}

async function deleteUser(req, res) {
  if (req.params.id === req.user.id) {
    throw new ApiError(422, "You cannot delete your own administrator account");
  }
  const user = await User.findByPk(req.params.id);
  if (!user) throw new ApiError(404, "User not found");
  if (user.role === "ADMIN") {
    throw new ApiError(403, "Administrator accounts cannot be deleted from this interface");
  }
  const notes = await Note.findAll({
    where: { ownerId: user.id },
    attributes: ["fileStoredName"],
  });
  const avatarName = user.avatarPath ? path.basename(user.avatarPath) : null;
  const deletedUserId = user.id;
  const deletedEmail = user.email;

  await user.destroy();

  await Promise.all([
    ...notes
      .filter((note) => note.fileStoredName)
      .map((note) =>
        unlink(path.resolve("uploads", "notes", path.basename(note.fileStoredName))).catch(
          () => {},
        ),
      ),
    ...(avatarName ? [unlink(path.resolve("uploads", "avatars", avatarName)).catch(() => {})] : []),
  ]);

  await auditAdmin(
    req,
    "ADMIN_USER_DELETED",
    "Administrator permanently deleted a user account",
    "USER",
    deletedUserId,
    { deletedEmail },
  );
  return res.status(204).send();
}

async function getSystemActivities(req, res) {
  const limit = Math.min(Number(req.query.limit || 100), 500);
  const where = {};
  if (req.query.action) where.action = req.query.action;
  if (req.query.userId) where.userId = req.query.userId;
  const items = await Activity.findAll({
    where,
    limit,
    order: [["createdAt", "DESC"]],
    include: [{ model: User, as: "user", attributes: ["id", "fullName", "email"] }],
  });
  return res.json({
    success: true,
    message: "Activities retrieved",
    data: { items },
  });
}

async function getSecurityAlerts(req, res) {
  const where = req.query.status ? { status: req.query.status } : {};
  return res.json({
    success: true,
    message: "Alerts retrieved",
    data: {
      alerts: await SecurityAlert.findAll({
        where,
        limit: 200,
        order: [["createdAt", "DESC"]],
      }),
    },
  });
}

async function updateSecurityAlert(req, res) {
  const alert = await SecurityAlert.findByPk(req.params.id);
  if (!alert) throw new ApiError(404, "Alert not found");
  const now = new Date();
  const comments = [...(alert.comments || [])];
  if (req.body.comment) {
    comments.push({
      text: req.body.comment,
      adminId: req.user.id,
      adminName: req.user.fullName,
      createdAt: now.toISOString(),
    });
  }
  await alert.update({
    status: req.body.status || alert.status,
    comments,
    ...(req.body.status === "REVIEWED" && { reviewedAt: now }),
    ...(req.body.status === "RESOLVED" && { resolvedAt: now }),
  });
  await auditAdmin(
    req,
    "SECURITY_ALERT_UPDATED",
    `Security alert marked ${alert.status}`,
    "SECURITY_ALERT",
    alert.id,
  );
  return res.json({ success: true, message: "Alert updated", data: { alert } });
}

async function getBlockedIps(_req, res) {
  const blockedIps = await BlockedIp.findAll({ order: [["createdAt", "DESC"]] });
  return res.json({ success: true, message: "Blocked IPs retrieved", data: { blockedIps } });
}

async function blockIp(req, res) {
  const [blockedIp, created] = await BlockedIp.findOrCreate({
    where: { ipAddress: req.body.ipAddress },
    defaults: {
      reason: req.body.reason,
      isPermanent: req.body.isPermanent,
      blockedUntil: req.body.blockedUntil || null,
    },
  });
  if (!created) {
    await blockedIp.update({
      reason: req.body.reason,
      isPermanent: req.body.isPermanent,
      blockedUntil: req.body.blockedUntil || null,
    });
  }
  await auditAdmin(
    req,
    "IP_BLOCKED",
    `IP address ${blockedIp.ipAddress} blocked`,
    "BLOCKED_IP",
    blockedIp.id,
  );
  return res.status(created ? 201 : 200).json({
    success: true,
    message: "IP address blocked",
    data: { blockedIp },
  });
}

async function unblockIp(req, res) {
  const blockedIp = await BlockedIp.findByPk(req.params.id);
  if (!blockedIp) throw new ApiError(404, "Blocked IP not found");
  const ipAddress = blockedIp.ipAddress;
  await blockedIp.destroy();
  await auditAdmin(req, "IP_UNBLOCKED", `IP address ${ipAddress} unblocked`, "BLOCKED_IP");
  return res.status(204).send();
}

async function getStatistics(_req, res) {
  const today = startOfToday();
  const [
    users,
    notes,
    sharedNotes,
    todayLogins,
    activeUsers,
    suspendedUsers,
    lockedAccounts,
    storage,
    alerts,
    mostActiveUsers,
    mostSharedSubjects,
  ] = await Promise.all([
    User.count({ where: { role: "STUDENT" } }),
    Note.count(),
    NoteShare.count({ distinct: true, col: "noteId" }),
    Activity.count({
      where: { action: "LOGIN_SUCCESS", createdAt: { [Op.gte]: today } },
      include: [
        {
          model: User,
          as: "user",
          required: true,
          where: { role: "STUDENT" },
          attributes: [],
        },
      ],
    }),
    User.count({ where: { role: "STUDENT", status: "ACTIVE" } }),
    User.count({ where: { role: "STUDENT", status: "SUSPENDED" } }),
    User.count({ where: { role: "STUDENT", status: "LOCKED" } }),
    Note.sum("fileSize"),
    SecurityAlert.count({ where: { status: { [Op.ne]: "RESOLVED" } } }),
    sequelize.query(
      `SELECT u.id, u."fullName", u.email, COUNT(a.id)::integer AS "activityCount"
       FROM activities a
       JOIN users u ON u.id = a."userId"
       WHERE u.role = 'STUDENT'
       GROUP BY u.id, u."fullName", u.email
       ORDER BY "activityCount" DESC
       LIMIT 5`,
      { type: QueryTypes.SELECT },
    ),
    sequelize.query(
      `SELECT COALESCE(n.subject, 'General') AS subject,
              COUNT(ns.id)::integer AS "shareCount"
       FROM note_shares ns
       JOIN notes n ON n.id = ns."noteId"
       GROUP BY COALESCE(n.subject, 'General')
       ORDER BY "shareCount" DESC
       LIMIT 5`,
      { type: QueryTypes.SELECT },
    ),
  ]);
  return res.json({
    success: true,
    message: "Statistics retrieved",
    data: {
      users,
      notes,
      sharedNotes,
      todayLogins,
      activeUsers,
      suspendedUsers,
      lockedAccounts,
      storageUsed: Number(storage || 0),
      alerts,
      mostActiveUsers,
      mostSharedSubjects,
    },
  });
}

async function getStorage(_req, res) {
  const pdfNotes = await Note.findAll({
    where: { filePath: { [Op.ne]: null } },
    attributes: ["id", "fileOriginalName", "fileStoredName", "fileSize", "updatedAt"],
    order: [["fileSize", "DESC"]],
  });
  const uploadDirectory = path.resolve("uploads", "notes");
  const files = await readdir(uploadDirectory).catch(() => []);
  const referencedFiles = new Set(pdfNotes.map((note) => note.fileStoredName));
  const unusedUploads = files.filter((file) => !referencedFiles.has(file));
  return res.json({
    success: true,
    message: "Storage details retrieved",
    data: {
      totalPdfs: pdfNotes.length,
      totalStorage: pdfNotes.reduce((total, note) => total + Number(note.fileSize || 0), 0),
      largestFiles: pdfNotes.slice(0, 10),
      unusedUploads,
    },
  });
}

async function generateReport(req, res) {
  const ranges = { daily: 1, weekly: 7, monthly: 30, "user-activity": 30, security: 30 };
  const since = new Date(Date.now() - ranges[req.query.type] * 86400000);
  const activities = await Activity.findAll({
    where: {
      createdAt: { [Op.gte]: since },
      ...(req.query.type === "security" && {
        action: { [Op.in]: ["LOGIN_FAILURE", "ACCOUNT_LOCKED", "UNAUTHORIZED_ACCESS"] },
      }),
    },
    order: [["createdAt", "DESC"]],
    include: [{ model: User, as: "user", attributes: ["fullName", "email"] }],
  });
  const escapeCsv = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const rows = [
    ["Date", "Action", "User", "Email", "Description", "IP Address"],
    ...activities.map((activity) => [
      activity.createdAt.toISOString(),
      activity.action,
      activity.user?.fullName,
      activity.user?.email,
      activity.description,
      activity.ipAddress,
    ]),
  ];
  const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\n");
  res.attachment(`securenote-${req.query.type}-report.csv`);
  return res.type("text/csv").send(csv);
}

module.exports = {
  getUsers,
  getUserById,
  updateUserStatus,
  recoverUserAccount,
  deleteUser,
  getSystemActivities,
  getSecurityAlerts,
  updateSecurityAlert,
  getBlockedIps,
  blockIp,
  unblockIp,
  getStatistics,
  getStorage,
  generateReport,
};
