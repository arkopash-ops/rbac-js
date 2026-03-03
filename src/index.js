require("dotenv").config();

const express = require("express");
const cookieParser = require("cookie-parser");

const dbConnect = require("./config/db");

const logger = require("./middlewares/logger.middleware");
const errorLogger = require("./middlewares/error.middleware");

const authRoutes = require("./routes/auth.routes");
const usersRoutes = require("./routes/user.routes");
const profileRoutes = require("./routes/profile.routes");
const adminRoutes = require("./routes/admin.routes");
const projectRoutes = require("./routes/project.routes");

dbConnect();

const app = express();

//middleware
app.use(express.json());
app.use(cookieParser());
app.use(logger);

//routes
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/project", projectRoutes);

app.use(errorLogger);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on poat ${PORT}`);
});
