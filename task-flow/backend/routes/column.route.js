import { Router } from "express";
import { authenticateToken, authorizeRoles } from "../middlewares/authMiddlewares.js";
import {
  getColumns,
  createColumn,
  updateColumn,
  deleteColumn,
} from "../controllers/column.controller.js";

const columnRouter = Router();
columnRouter.use(authenticateToken);

columnRouter.route("/getAllColumns").get(getColumns);
columnRouter
  .route("/createColumn")
  .post(authorizeRoles("admin", "supervisor"), createColumn);
columnRouter
  .route("/updateColumn/:id")
  .patch(authorizeRoles("admin", "supervisor"), updateColumn);
columnRouter
  .route("/deleteColumn/:id")
  .delete(authorizeRoles("admin", "supervisor"), deleteColumn);

export default columnRouter;
