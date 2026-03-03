const Profile = require("../models/profile.model");
const User = require("../models/user.model");

const getMyProfile = async (req, res, next) => {
    try {
        const profile = await Profile.findOne({ user: req.user.id })
            .populate({
                path: "user",
                select: "username role -_id"
            })
            .populate({
                path: "projects",
                select: "title status -_id"
            });

        if (!profile) {
            const err = new Error("Profile not found.");
            err.status = 404;
            return next(err);
        }

        res
            .status(200)
            .json({
                success: true,
                message: "Successfully Fetched profile.",
                profile
            });
    } catch (err) {
        next(err)
    }
};

const updateMyProfile = async (req, res, next) => {
    try {
        const profile = await Profile.findOne({ user: req.user.id });
        if (!profile) {
            const err = new Error("Profile not found.");
            err.status = 404;
            return next(err);
        }

        Object.assign(profile, req.body);
        await profile.save();

        return res
            .status(200)
            .json({
                success: true,
                message: `Profile Updated successfully.`,
                profile
            });
    } catch (err) {
        next(err)
    }
};

const deleteMyProfile = async (req, res, next) => {
    try {
        const profile = await Profile.findOne({ user: req.user.id });
        if (!profile) {
            const err = new Error("Profile not found.");
            err.status = 404;
            return next(err);
        }

        await Profile.deleteOne({ user: req.user.id });
        await User.deleteOne({ _id: req.user.id });

        res.status(200).json({
            success: true,
            message: `User account and profile with Name: ${profile.fullname} deleted Permanently.`
        });
    } catch (err) {
        next(err)
    }
};

module.exports = { getMyProfile, updateMyProfile, deleteMyProfile };
