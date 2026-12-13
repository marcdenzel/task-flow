import { Router } from "express";
import { authenticateToken, authorizeRoles, authorizePrivilege } from "../middlewares/authMiddlewares.js";
import { createTeam, getTeamAll, updateTeamMembers, getMemberCandidates, updateTeamMember } from "../controllers/team.controller.js";

const teamRouter = Router();

teamRouter.use(authenticateToken);

teamRouter.route("/createTeam").post(authorizePrivilege("createTeams"), createTeam);
teamRouter.route("/getTeamAll").get(getTeamAll);
teamRouter
  .route("/updateTeamMembers/:id")
  .patch(authorizeRoles("admin", "supervisor"), updateTeamMembers);
teamRouter
  .route("/memberCandidates")
  .get(authorizeRoles("admin", "supervisor"), getMemberCandidates);
teamRouter
  .route("/updateTeamMember/:teamId/:userId")
  .patch(authorizeRoles("admin", "supervisor"), updateTeamMember);

export default teamRouter;
