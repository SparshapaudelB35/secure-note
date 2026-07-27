const cookieParser = require("cookie-parser");
const cors = require("cors");
const express = require("express");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("node:path");
const errorMiddleware = require("./middleware/error.middleware");
const blockedIpMiddleware = require("./middleware/blockedIp.middleware");
const ipAccessMiddleware = require("./middleware/ipAccess.middleware");
const { globalLimiter } = require("./middleware/rateLimit.middleware");
const notFoundMiddleware = require("./middleware/notFound.middleware");
const activityRoutes = require("./routes/activity.routes");
const adminRoutes = require("./routes/admin.routes");
const authRoutes = require("./routes/auth.routes");
const noteRoutes = require("./routes/note.routes");
const notificationRoutes = require("./routes/notification.routes");
const shareRoutes = require("./routes/share.routes");
const uploadRoutes = require("./routes/upload.routes");
const userRoutes = require("./routes/user.routes");

const app = express();

app.disable("x-powered-by");
if (process.env.TRUST_PROXY === "true") app.set("trust proxy", 1);
if (process.env.ENFORCE_HTTPS === "true") {
  app.use((request, response, next) => {
    if (request.secure) return next();
    return response.redirect(308, `https://${request.get("host")}${request.originalUrl}`);
  });
}
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "50kb" }));
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use("/uploads/avatars", express.static(path.resolve("uploads", "avatars")));

app.get("/api/health", (_request, response) => {
  response.status(200).json({
    success: true,
    message: "SecureNote API is running",
  });
});

app.use("/api", ipAccessMiddleware);
app.use("/api", blockedIpMiddleware);
app.use("/api", globalLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/shares", shareRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
