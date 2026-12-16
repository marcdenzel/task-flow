import mongoose from "mongoose";
import { Team } from "../model/team.model.js";
import { User } from "../model/user.model.js";
import { recordAuditLog } from "../utils/auditLog.js";
import { PRIVILEGE_KEYS } from "../utils/permissions.js";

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

        const populated = await team.populate("leader", "username email role department")
            .populate("members", "username email role department status");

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
        const canViewAllTeams =
            req.user.role === "admin" || Boolean(req.user.privileges?.viewAllTeams);

        const scope = canViewAllTeams
            ? {}
            : { $or: [{ leader: req.user.id }, { members: req.user.id }] };

        const teams = await Team.find(scope)
            .populate("leader", "username email role department")
            .populate("members", "username email role department status")
            .sort({ name: 1 });

        return res.status(200).json(teams);
    } catch {
        return res.status(500).json({ message: "Internal server error" });
    }
};

const updateTeamMembers = async (req, res) => {
    try {
        const { members } = req.body;

        if (!Array.isArray(members)) {
            return res.status(400).json({
                message: "members must be an array of user IDs",
            });
        }

        if (!members.every((id) => typeof id === "string" && mongoose.isValidObjectId(id))) {
            return res.status(400).json({
                message: "members must contain valid user IDs",
            });
        }

        const uniqueIds = [...new Set(members)];

        const memberUsers = await User.find({
            _id: mongoose.trusted({ $in: uniqueIds }),
        }).select("_id role");
        if (memberUsers.length !== uniqueIds.length) {
            return res.status(400).json({ message: "One or more members do not exist" });
        }

        // admins cannot be team members
        if (memberUsers.some((u) => u.role === "admin")) {
            return res.status(400).json({ message: "Admins cannot be team members" });
        }

        const team = await Team.findByIdAndUpdate(
            req.params.id,
            { $set: { members: uniqueIds } },
            { new: true, runValidators: true },
        )
            .populate("leader", "username email role department")
            .populate("members", "username email role department status");

        if (!team) {
            return res.status(404).json({ message: "Team not found" });
        }

        void recordAuditLog(req, { action: "team_members_updated" });

        return res.status(200).json({
            message: "Team members updated successfully",
            team,
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ message: "Invalid team ID format" });
        }
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: error.message });
        }
        console.error("updateTeamMembers error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

const getMemberCandidates = async (req, res) => {
    try {
        // Fetch users and filter in JavaScript so we never send MongoDB operator
        // filters ($ne) through mongoose. sanitizeFilter rejects untrusted
        // operators and was the cause of the 500 on some deployments.
        const users = await User.find({})
            .select("username role department status")
            .sort({ username: 1 })
            .lean();

        const teams = await Team.find({})
            .select("leader members")
            .lean();

        const assignedIds = new Set();
        for (const team of teams) {
            if (team.leader) assignedIds.add(String(team.leader));
            for (const member of team.members || []) {
                if (member) assignedIds.add(String(member));
            }
        }

        const candidates = users
            .filter((u) => u.role !== "admin" && u.status !== "resigned")
            .map((u) => ({
                ...u,
                id: u._id,
                isUnassigned: !assignedIds.has(String(u._id)),
            }));

        return res.status(200).json(candidates);
    } catch (error) {
        console.error("getMemberCandidates error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

const updateTeamMember = async (req, res) => {
    try {
        const { teamId, userId } = req.params;

        const team = await Team.findById(teamId).select("leader members");
        if (!team) {
            return res.status(404).json({ message: "Team not found" });
        }

        const leaderId = String(team.leader || "");
        const memberIds = (team.members || []).map((m) => String(m));
        const isLeader = userId === leaderId;
        const isMember = memberIds.includes(userId);

        if (!isLeader && !isMember) {
            return res.status(404).json({ message: "Member not found in this team" });
        }

        const memberUser = await User.findById(userId);
        if (!memberUser) {
            return res.status(404).json({ message: "User not found" });
        }

        // Supervisors cannot edit supervisor/admin accounts.
        if (
            req.user.role === "supervisor" &&
            (memberUser.role === "supervisor" || memberUser.role === "admin")
        ) {
            return res.status(403).json({
                message: "Only an admin can edit supervisor accounts",
            });
        }

        const { username, department, role, status } = req.body;

        const updates = {};

        if (username !== undefined) {
            if (typeof username !== "string" || !username.trim()) {
                return res.status(400).json({ message: "Invalid username" });
            }
            if (username.trim().length < 4) {
                return res.status(400).json({ message: "Username must be at least 4 characters" });
            }
            updates.username = username.trim();
        }

        if (department !== undefined) {
            updates.department =
                typeof department === "string" && department.trim()
                    ? department.trim()
                    : "Unassigned";
        }

        if (status !== undefined) {
            if (!["employed", "resigned"].includes(String(status).toLowerCase().trim())) {
                return res.status(400).json({ message: "Invalid status" });
            }
            updates.status = String(status).toLowerCase().trim();
        }

        if (role !== undefined) {
            const requestedRole = String(role).toLowerCase().trim();

            if (!["engineer", "team_leader", "supervisor"].includes(requestedRole)) {
                return res.status(400).json({ message: "Invalid role" });
            }

            if (requestedRole === "admin") {
                return res.status(400).json({ message: "Invalid role" });
            }

            if (req.user.role === "supervisor" && !["engineer", "team_leader"].includes(requestedRole)) {
                return res.status(403).json({
                    message: "Only an admin can set supervisor roles",
                });
            }

            if (isLeader && requestedRole !== "team_leader") {
                return res.status(400).json({
                    message: "The team leader must keep the team_leader role",
                });
            }

            updates.role = requestedRole;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No member changes provided",
            });
        }

        const updateOperation = { $set: updates };
        if (updates.role && updates.role !== memberUser.role) {
            updateOperation.$unset = Object.fromEntries(
                PRIVILEGE_KEYS.map((key) => [`privileges.${key}`, ""]),
            );
        }

        const userToUpdate = await User.findByIdAndUpdate(
            userId,
            updateOperation,
            { new: true, runValidators: true },
        ).select("username email role department status createdAt");

        if (!userToUpdate) {
            return res.status(404).json({ message: "User not found" });
        }

        void recordAuditLog(req, { action: "team_member_updated" });

        const updated = userToUpdate.toObject();
        return res.status(200).json({
            message: "Team member updated successfully",
            user: {
                ...updated,
                id: updated._id,
            },
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ message: "Invalid ID format" });
        }
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: error.message });
        }
        if (error.code === 11000) {
            return res.status(409).json({ message: "Username or email already exist" });
        }
        console.error("updateTeamMember error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export { createTeam, getTeamAll, updateTeamMembers, getMemberCandidates, updateTeamMember };
