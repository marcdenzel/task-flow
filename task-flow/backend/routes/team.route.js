import { Router } from "express";
import { authenticateToken, authorizeRoles, authorizePrivilege } from "../middlewares/authMiddlewares.js";
import { createTeam, getTeamAll, updateTeamMembers } from "../controllers/team.controller.js";

const teamRouter = Router();

teamRouter.use(authenticateToken);

teamRouter.route("/createTeam").post(authorizePrivilege("createTeams"), createTeam);
teamRouter.route("/getTeamAll").get(getTeamAll);
teamRouter.route("/updateTeamMembers/:id").patch(authorizeRoles("admin"), updateTeamMembers);

export default teamRouter;
