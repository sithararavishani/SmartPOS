const AuditLog = require('../models/AuditLog');

const logAudit = async (req, action, entity, entityId, details = '') => {
  try {
    await AuditLog.create({
      user: req.user?._id,
      action,
      entity,
      entityId: entityId ? String(entityId) : undefined,
      details,
    });
  } catch (err) {
    // Ignore audit log errors so main operations are never blocked
  }
};

module.exports = logAudit;
