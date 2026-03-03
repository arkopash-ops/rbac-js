const express = require("express");
const project = require("../controllers/project.controller");
const verifyToken = require("../middlewares/auth.middleware");
const authorizedRole = require("../middlewares/role.middleware");

const router = express.Router();

router.get(
    "/myProjects",
    verifyToken,
    authorizedRole("manager","employee"),
    project.getMyProjects
);

router.get(
    "/:projectId",
    verifyToken,
    authorizedRole("manager","employee"),
    project.fetchProject
);

router.put(
    "/:projectId",
    verifyToken,
    authorizedRole("admin", "manager"),
    project.assignTeamMembers
);

module.exports = router;
