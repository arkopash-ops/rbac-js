const express = require("express");
const profile = require("../controllers/profile.controller");
const verifyToken = require("../middlewares/auth.middleware");
const authorizedRole = require("../middlewares/role.middleware");

const router = express.Router();

router.get(
    "/me",
    verifyToken,
    authorizedRole("admin", "manager", "employee"),
    profile.getMyProfile
);

router.put(
    "/me",
    verifyToken,
    authorizedRole("admin", "manager", "employee"),
    profile.updateMyProfile
);

router.delete(
    "/me",
    verifyToken,
    authorizedRole("admin", "manager", "employee"),
    profile.deleteMyProfile
);

module.exports = router;
