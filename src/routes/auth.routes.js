const express = require("express");
const auth = require("../controllers/auth.controller");
const router = express.Router();
const verifyToken = require("../middlewares/auth.middleware");

router.post(
    "/register",
    auth.register
);

router.post(
    "/login",
    auth.login
);

router.post(
    "/logout",
    verifyToken,
    auth.logout
);

module.exports = router;
