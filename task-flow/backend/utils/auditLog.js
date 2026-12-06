import { AuditLog } from "../model/auditLog.model.js";

export async function recordAuditLog(req, { action, actor } = {}) {
  try {
    const current = actor || req.user;
    if (!current) return;

    await AuditLog.create({
      user: current.id || current._id || null,
      name: current.username || current.name || "unknown",
      role: current.role || "unknown",
      ip: req.ip || req.socket?.remoteAddress || "unknown",
      action: action || "unknown",
    });
  } catch (error) {
    // Audit logging must never break the request/response cycle.
    console.error("recordAuditLog failed:", error.message);
  }
}
