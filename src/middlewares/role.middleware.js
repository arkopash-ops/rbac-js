const authorizedRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.user.role)) {
            const err = new Error("Access Denied.");
            err.status = 403;
            return next(err);
        }
        next();
    }
}

module.exports = authorizedRole;
