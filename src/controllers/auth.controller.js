const User = require("../models/user.model");
const Profile = require("../models/profile.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const generateTokenAndSetCookie = (res, user) => {
    const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );

    res.cookie("token", token, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 60 * 60 * 1000
    });
}

const register = async (req, res, next) => {
    try {
        const { username, password, role } = req.body;

        const user = await User.findOne({ username });
        if (user) {
            const err = new Error(`User with Username: "${username}" is alreay Registered.`);
            err.status = 500;
            return next(err);
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            username,
            password: hashedPassword,
            role
        });
        await newUser.save();

        await Profile.create({
            user: newUser._id,
            fullname: username,
            email: `${username}@mail.com`,
            project: []
        });

        generateTokenAndSetCookie(res, newUser);

        return res
            .status(201)
            .json({
                success: true,
                message: `User Registered Successfully`,
                newUser: {
                    _id: newUser._id,
                    username: newUser.username,
                    role: newUser.role
                },
            });
    } catch (err) {
        next(err)
    }
};

const login = async (req, res, next) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });
        if (!user) {
            const err = new Error("Invalide Credentials.");
            err.status = 401;
            return next(err);
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            const err = new Error("Invalide Credentials.");
            err.status = 401;
            return next(err);
        }

        generateTokenAndSetCookie(res, user);

        return res
            .status(200)
            .json({
                success: true,
                message: `User Logged in Successfully`,
                user: {
                    _id: user._id,
                    username: user.username,
                    role: user.role
                }
            });
    } catch (err) {
        next(err)
    }
};

const logout = async (req, res, next) => {
    try {
        res.clearCookie("token");

        return res.status(200).json({
            success: true,
            message: "User logged out successfully."
        });

    } catch (error) {
        next(error);
    }
};

module.exports = { register, login, logout };
