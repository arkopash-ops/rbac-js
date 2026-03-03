const express = require("express");
const router = express.Router();
const verifyToken = require("../middlewares/auth.middleware");
const authorizedRole = require("../middlewares/role.middleware");

//admin routes
router.get(
    "/admin",
    verifyToken,
    authorizedRole("admin"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome Admin."
        });
    }
);

// admin & manager routes
router.get(
    "/manager",
    verifyToken,
    authorizedRole("admin", "manager"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome Manager."
        });
    }
);

// All Users routes
router.get(
    "/user",
    verifyToken,
    authorizedRole("admin", "manager", "user"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome User."
        });
    }
);

module.exports = router;
