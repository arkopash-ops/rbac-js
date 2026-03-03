function errorLogger(err, req, res, next) {
    console.error(
        `ERROR ${req.method} ${req.url} - ${err.message}`
    );

    res
        .status(err.status || 500)
        .json({
            success: false,
            message: err.message || "Internal Server Error",
        });
}

module.exports = errorLogger;
