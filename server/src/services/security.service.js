const { BlockedIp, SecurityAlert } = require("../models");
const { createNotification } = require("./notification.service");

async function createSecurityAlert(data) {
  const alert = await SecurityAlert.create({
    userId: data.userId || null,
    severity: data.severity,
    status: "OPEN",
    type: data.type,
    description: data.description,
    ipAddress: data.ipAddress,
    metadata: data.metadata,
  });
  if (data.userId) {
    await createNotification({
      userId: data.userId,
      type: "SECURITY_ALERT",
      title: "Security alert",
      message: data.description,
      link: "/activity",
      metadata: { alertId: alert.id, severity: data.severity },
    }).catch(() => {});
  }
  return alert;
}

async function isIpBlocked(ipAddress) {
  const block = await BlockedIp.findOne({ where: { ipAddress } });
  if (!block) return false;
  return block.isPermanent || (block.blockedUntil && block.blockedUntil > new Date());
}

function blockIp({ ipAddress, reason, blockedUntil = null, isPermanent = false }) {
  return BlockedIp.upsert({ ipAddress, reason, blockedUntil, isPermanent });
}

module.exports = { createSecurityAlert, isIpBlocked, blockIp };
