const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
    let token;
    const authHeader = req.header("Authorization") || req.header("authorization");

    if (authHeader && authHeader.startsWith("Bearer")) {
        token = authHeader.split(" ")[1];
    }

    if (!token && req.cookies?.token) {
        token = req.cookies.token;
    }

    if (!token) {
        const err = new Error("No Token, Authorization denied.");
        err.status = 401;
        return next(err);
    }

    try {
        const decode = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decode;
        console.log("The decoded user is: ", JSON.stringify(req.user, null, 2));
        next();
    } catch (err) {
        next(err)
    }
}

module.exports = verifyToken;
