const mongoose = require("mongoose");
const Profile = require("../models/profile.model");
const User = require("../models/user.model");
const Project = require("../models/project.model");


// Profile
const getProfile = async (req, res, next) => {
    try {
        const profiles = await Profile.findOne({ user: req.params.userId })
            .populate({
                path: "projects",
                select: "title status"
            });

        if (!profiles) {
            const err = new Error("Profile not found.");
            err.status = 404;
            return next(err);
        }

        res
            .status(200)
            .json({
                success: true,
                message: "Successfully Fetched profile.",
                profiles
            });
    } catch (error) {
        next(error);
    }
};

const updateProfile = async (req, res, next) => {
    try {
        const profile = await Profile.findOne({ user: req.params.userId });
        if (!profile) {
            const err = new Error("Profile not found.");
            err.status = 404;
            return next(err);
        }

        const { projects, ...updatableFields } = req.body;
        Object.assign(profile, updatableFields);
        await profile.save();

        res.status(200).json({
            success: true,
            message: "Profile successfully updated.",
            profile
        });
    } catch (error) {
        next(error);
    }
};

const deleteProfile = async (req, res, next) => {
    try {
        const userId = req.params.userId;

        const profile = await Profile.findOne({ user: userId });
        if (!profile) {
            const err = new Error("Profile not found.");
            err.status = 404;
            return next(err);
        }

        await Profile.deleteOne({ user: userId });
        await User.deleteOne({ _id: userId });

        res.status(200).json({
            success: true,
            message: `User account and profile with Name: ${profile.fullname} deleted permanently.`
        });
    } catch (error) {
        next(error);
    }
};

const getAllProfile = async (req, res, next) => {
    try {
        const profiles = await Profile.find()
            .populate('user', 'username')
            .populate({
                path: "projects",
                select: "title status"
            });

        if (!profiles || profiles.length === 0) {
            const err = new Error("No Profiles found.");
            err.status = 404;
            return next(err);
        }

        res.status(200).json({
            success: true,
            message: "Profiles successfully fetched.",
            profiles
        });
    } catch (error) {
        next(error);
    }
};


// Prjoect
const createProject = async (req, res, next) => {
    try {
        const {
            title,
            description,
            projectManager,
            teamMembers = [],
            status,
            priority
        } = req.body;

        if (!title || !projectManager) {
            const err = new Error("Title and Project Manager are required.");
            err.status = 400;
            return next(err);
        }

        if (!mongoose.Types.ObjectId.isValid(projectManager)) {
            const err = new Error("Invalid Project Manager ID.");
            err.status = 400;
            return next(err);
        }

        if (teamMembers.some(id => !mongoose.Types.ObjectId.isValid(id))) {
            const err = new Error("Project Manager not found.");
            err.status = 404;
            return next(err);
        }

        const managerExists = await User.findById(projectManager);
        if (!managerExists) {
            return res
                .status(404)
                .json({
                    success: false,
                    message: "Project Manager not found."
                });
        }

        const uniqueTeamMembers = [...new Set([...teamMembers, projectManager])];

        const project = await Project.create({
            title,
            description,
            projectManager,
            teamMembers: uniqueTeamMembers,
            status,
            priority
        });

        await Promise.all(
            uniqueTeamMembers.map(async (userId) => {
                const profile = await Profile.findOne({ user: userId });
                if (profile) {
                    if (!profile.projects.includes(project._id)) {
                        profile.projects.push(project._id);
                        await profile.save();
                    }
                }
            })
        );

        return res
            .status(201)
            .json({
                success: true,
                message: "Project Created Successfully and linked to profiles.",
                newProject: project
            });
    } catch (error) {
        next(error);
    }
};

const getProject = async (req, res, next) => {
    try {
        const { projectId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            const err = new Error("Invalid Project ID.");
            err.status = 400;
            return next(err);
        }

        const project = await Project.findById(projectId)
            .populate({
                path: "projectManager",
                select: "username role"
            })
            .populate({
                path: "teamMembers",
                select: "username role"
            });

        if (!project) {
            const err = new Error("Project not found.");
            err.status = 404;
            return next(err);
        }

        return res
            .status(200)
            .json({
                success: true,
                project
            });
    } catch (err) {
        next(err);
    }
};

const updateProject = async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const {
            title,
            description,
            projectManager,
            teamMembers,
            status,
            priority
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            const err = new Error("Invalid Project ID.");
            err.status = 400;
            return next(err);
        }

        const project = await Project.findById(projectId);
        if (!project) {
            const err = new Error("Project not found.");
            err.status = 404;
            return next(err);
        }

        if (projectManager) {
            if (!mongoose.Types.ObjectId.isValid(projectManager)) {
                const err = new Error("Invalid Project Manager ID.");
                err.status = 400;
                return next(err);
            }

            const managerExists = await User.findById(projectManager);
            if (!managerExists) {
                const err = new Error("Project Manager not found.");
                err.status = 404;
                return next(err);
            }
        }

        if (teamMembers && teamMembers.some(id => !mongoose.Types.ObjectId.isValid(id))) {
            const err = new Error("One or more Team Member IDs are invalid.");
            err.status = 400;
            return next(err);
        }

        // Updated list of Team Members
        const updatedTeamMembers = teamMembers
            ? [...new Set([...teamMembers, projectManager || project.projectManager])]
            : project.teamMembers;

        // Update Project
        project.title = title !== undefined ? title : project.title;
        project.description = description !== undefined ? description : project.description;
        project.projectManager = projectManager || project.projectManager;
        project.teamMembers = updatedTeamMembers;
        project.status = status !== undefined ? status : project.status;
        project.priority = priority !== undefined ? priority : project.priority;

        await project.save();

        const populatedProject = await Project.findById(project._id)
            .populate({
                path: "projectManager",
                select: "username role"
            })
            .populate({
                path: "teamMembers",
                select: "username role"
            });

        // Update Profiles
        // Remove ProjectId from old User
        // Add ProjectId to new User
        const oldUsers = [project.projectManager.toString(), ...project.teamMembers.map(u => u.toString())];
        const newUsers = updatedTeamMembers.map(u => u.toString());
        const usersToRemove = oldUsers.filter(u => !newUsers.includes(u));
        const usersToAdd = newUsers.filter(u => !oldUsers.includes(u));

        if (usersToRemove.length > 0) {
            await Profile.updateMany(
                { user: { $in: usersToRemove } },
                { $pull: { projects: project._id } }
            );
        }

        if (usersToAdd.length > 0) {
            await Promise.all(
                usersToAdd.map(async (userId) => {
                    const profile = await Profile.findOne({ user: userId });
                    if (profile && !profile.projects.includes(project._id)) {
                        profile.projects.push(project._id);
                        await profile.save();
                    }
                })
            );
        }

        return res
            .status(200)
            .json({
                success: true,
                message: "Project updated successfully.",
                updatedProject: populatedProject
            });
    } catch (err) {
        next(err)
    }
};

const deleteProject = async (req, res, next) => {
    try {
        const { projectId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            const err = new Error("Invalid Project ID.");
            err.status = 400;
            return next(err);
        }

        const project = await Project.findById(projectId);
        if (!project) {
            const err = new Error("Project not found.");
            err.status = 404;
            return next(err);
        }

        const allUsers = [project.projectManager, ...project.teamMembers];

        await Profile.updateMany(
            { user: { $in: allUsers } },
            { $pull: { projects: project._id } }
        );

        await Project.findByIdAndDelete(projectId);

        return res
            .status(200)
            .json({
                success: true,
                message: "Project deleted and removed from all profiles."
            });
    } catch (err) {
        next(err);
    }
};

const getAllProject = async (req, res, next) => {
    try {
        const projects = await Project.find()
            .populate({
                path: "projectManager",
                select: "username role"
            })
            .populate({
                path: "teamMembers",
                select: "username role"
            });

        return res.status(200).json({
            success: true,
            count: projects.length,
            projects
        });
    } catch (err) {
        next(err);
    }
}

module.exports = {
    getProfile,
    updateProfile,
    deleteProfile,
    getAllProfile,
    createProject,
    getProject,
    updateProject,
    deleteProject,
    getAllProject
};
