const express = require("express");
const admin = require("../controllers/admin.controller");
const verifyToken = require("../middlewares/auth.middleware");
const authorizedRole = require("../middlewares/role.middleware");

const router = express.Router();


// Profile routes 
router.get(
    "/profile/:userId",
    verifyToken,
    authorizedRole("admin"),
    admin.getProfile
);

router.put(
    "/profile/:userId",
    verifyToken,
    authorizedRole("admin"),
    admin.updateProfile
);

router.delete(
    "/profile/:userId",
    verifyToken,
    authorizedRole("admin"),
    admin.deleteProfile
);

router.get(
    "/allProfiles",
    verifyToken,
    authorizedRole("admin"),
    admin.getAllProfile
);


// Project routes
router.post(
    "/project",
    verifyToken,
    authorizedRole("admin"),
    admin.createProject
);

router.get(
    "/project/:projectId",
    verifyToken,
    authorizedRole("admin"),
    admin.getProject
);

router.put(
    "/project/:projectId",
    verifyToken,
    authorizedRole("admin"),
    admin.updateProject
);

router.delete(
    "/project/:projectId",
    verifyToken,
    authorizedRole("admin"),
    admin.deleteProject
);

router.get(
    "/allProjects",
    verifyToken,
    authorizedRole("admin"),
    admin.getAllProject
);

module.exports = router;
