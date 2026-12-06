import { Team } from "../model/team.model.js";
import { User } from "../model/user.model.js";
import { recordAuditLog } from "../utils/auditLog.js";

const createTeam = async (req, res) => {
    try {
        const { name, department, leader, isAvailable } = req.body;

        if (!name?.trim() || !department?.trim() || !leader) {
            return res.status(400).json({
                message: "Team name, department, and leader are required",
            });
        }

        const leaderUser = await User.findById(leader).select("username role");
        if (!leaderUser) {
            return res.status(400).json({ message: "Team leader not found" });
        }
        if (leaderUser.role !== "team_leader") {
            return res.status(400).json({ message: "Selected user is not a team leader" });
        }

        const existing = await Team.findOne({ name: name.trim() });
        if (existing) {
            return res.status(409).json({ message: "Team already exists" });
        }

        const team = await Team.create({
            name: name.trim(),
            department: department.trim(),
            leader,
            isAvailable: isAvailable !== false,
        });

        const populated = await team.populate("leader", "username email role department");

        void recordAuditLog(req, { action: "team_created" });

        return res.status(201).json({
            message: "Team created successfully",
            team: populated,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: error.message });
        }
        if (error.code === 11000) {
            return res.status(409).json({ message: "Team already exists" });
        }
        console.error("createTeam error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

const getTeamAll = async (req, res) => {
    try {
        const teams = await Team.find()
            .populate("leader", "username email role department")
            .sort({ name: 1 });

        return res.status(200).json(teams);
    } catch {
        return res.status(500).json({ message: "Internal server error" });
    }
};

export { createTeam, getTeamAll };
