const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true,
    },
    fullname: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, "Please use a valid email address"],
    },
    phoneNo: {
        type: String,
        default: "",
        trim: true,
        match: [/^\d{10}$/, "Please use a valid phone number"],
    },
    bio: {
        type: String,
        default: "I'm new User.",
        trim: true,
        set: (s) => s || "I'm new User."
    },
    profileImageUrl: {
        type: String,
        default: "/public/default-profile.jpg",
        trim: true,
        set: (s) => s || "/public/default-profile.jpg",
    },
    address: {
        street: { type: String, default: "" },
        city: { type: String, default: "" },
        state: { type: String, default: "" },
        zip: { type: String, default: "" },
        country: { type: String, default: "" },
    },
    projects: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
    }],
}, { timestamps: true });

module.exports = mongoose.model("Profile", profileSchema);
