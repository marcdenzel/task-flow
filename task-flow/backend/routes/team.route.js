import { Router } from "express";
import { authenticateToken, authorizePrivilege } from "../middlewares/authMiddlewares.js";
import { createTeam, getTeamAll } from "../controllers/team.controller.js";

const teamRouter = Router();

teamRouter.use(authenticateToken);

teamRouter.route("/createTeam").post(authorizePrivilege("createTeams"), createTeam);
teamRouter.route("/getTeamAll").get(getTeamAll);

export default teamRouter;
