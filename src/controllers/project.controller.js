const mongoose = require("mongoose");
const Project = require("../models/project.model");
const Profile = require("../models/profile.model");

const assignTeamMembers = async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const { teamMembers } = req.body;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            const err = new Error("Invalid Project ID.");
            err.status = 400;
            return next(err);
        }

        if (!teamMembers || !Array.isArray(teamMembers) || teamMembers.length === 0) {
            const err = new Error("teamMembers array is required.");
            err.status = 400;
            return next(err);
        }

        if (teamMembers.some(id => !mongoose.Types.ObjectId.isValid(id))) {
            const err = new Error("One or more Team Member IDs are invalid.");
            err.status = 400;
            return next(err);
        }

        const project = await Project.findById(projectId);
        if (!project) {
            const err = new Error("Project not found.");
            err.status = 404;
            return next(err);
        }

        // Filter duplicates and already assigned members
        const newTeamMembers = teamMembers.filter(
            id => !project.teamMembers.includes(id) && id !== project.projectManager.toString()
        );

        if (newTeamMembers.length === 0) {
            // Populate before sending
            const populatedProject = await Project.findById(project._id)
                .populate({ path: "projectManager", select: "username role" })
                .populate({ path: "teamMembers", select: "username role" });

            return res.status(200).json({
                success: true,
                message: "No new members to assign.",
                project: populatedProject
            });
        }

        // Add new Members to Project
        project.teamMembers.push(...newTeamMembers);
        await project.save();

        // Update Profiles
        await Promise.all(
            newTeamMembers.map(async (userId) => {
                const profile = await Profile.findOne({ user: userId });
                if (profile && !profile.projects.includes(project._id)) {
                    profile.projects.push(project._id);
                    await profile.save();
                }
            })
        );

        // Populate before sending
        const populatedProject = await Project.findById(project._id)
            .populate({ path: "projectManager", select: "username role" })
            .populate({ path: "teamMembers", select: "username role" });

        return res.status(200).json({
            success: true,
            message: "Team members assigned successfully.",
            project: populatedProject
        });
    } catch (err) {
        next(err);
    }
};

const getMyProjects = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const projects = await Project.find({
            $or: [
                { projectManager: userId },
                { teamMembers: userId }
            ]
        })
        .populate("projectManager", "username role")
        .populate("teamMembers", "username role");

        return res.status(200).json({
            success: true,
            count: projects.length,
            projects
        });

    } catch (err) {
        next(err);
    }
};

const fetchProject = async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const userId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            const err = new Error("Invalid Project ID.");
            err.status = 400;
            return next(err);
        }

        const project = await Project.findOne({
            _id: projectId,
            $or: [
                { projectManager: userId },
                { teamMembers: userId }
            ]
        })
        .populate("projectManager", "username role")
        .populate("teamMembers", "username role");

        if (!project) {
            const err = new Error("Project not found or access denied.");
            err.status = 404;
            return next(err);
        }

        return res.status(200).json({
            success: true,
            project
        });

    } catch (err) {
        next(err);
    }
};

module.exports = {
    assignTeamMembers,
    getMyProjects,
    fetchProject
};
