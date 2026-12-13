import { Router } from "express";
import {
  authenticateToken,
  authorizeRoles,
} from "../middlewares/authMiddlewares.js";
import {
  createCategory,
  deleteCategory,
  getCategories,
} from "../controllers/category.controller.js";

const categoryRouter = Router();

categoryRouter.use(authenticateToken);

categoryRouter.route("/getAllCategories").get(getCategories);
categoryRouter
  .route("/createCategory")
  .post(authorizeRoles("admin", "supervisor"), createCategory);
categoryRouter
  .route("/deleteCategory/:id")
  .delete(authorizeRoles("admin", "supervisor"), deleteCategory);

export default categoryRouter;
