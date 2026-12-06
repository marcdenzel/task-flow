import { Router } from "express";

import { getAuditLogs } from "../controllers/auditLog.controller.js";
import {
  authenticateToken,
  authorizeRoles,
} from "../middlewares/authMiddlewares.js";

const auditLogRouter = Router();

auditLogRouter.use(authenticateToken, authorizeRoles("admin"));
auditLogRouter.route("/").get(getAuditLogs);

export default auditLogRouter;
