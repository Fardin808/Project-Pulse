import express from "express";
import cron from "node-cron";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import { runRiskChecks, runScheduledUnlocks } from "./services/scheduledJobs.js";

import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import staffFindingRoutes from "./routes/staffFindingRoutes.js";
import taskRequestRoutes from "./routes/taskRequestRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import riskRoutes from "./routes/RiskRoutes.js";
import cronRoutes from "./routes/cronRoutes.js";

dotenv.config();

const isVercel = Boolean(process.env.VERCEL);

if (!isVercel) {
  connectDB().catch((error) => {
    console.error("Database startup failed:", error);
    process.exit(1);
  });
}

const app = express(); //backend server

// CORS: allow only the origins listed in CLIENT_URL (comma-separated).
// If CLIENT_URL is not set, every origin is allowed (local development).
const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin:
      allowedOrigins.length === 0
        ? true
        : (origin, callback) => {
            // Requests without an Origin header (curl, cron, server-to-server)
            if (!origin || allowedOrigins.includes(origin)) {
              return callback(null, true);
            }
            callback(null, false);
          },
  })
);

app.use(express.json());

if (isVercel) {
  app.use(async (req, res, next) => {
    try {
      await connectDB();
      next();
    } catch (error) {
      res.status(503).json({
        message: "Database connection unavailable",
      });
    }
  });
}

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/staff", staffFindingRoutes);
app.use("/api/task-requests", taskRequestRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/risks", riskRoutes);
app.use("/api/cron", cronRoutes);

app.get("/", (req, res) => {
  res.send("Project Pulse API is running");
});

const PORT = process.env.PORT || 5000;

const logIfChanged = (results) => {
  for (const [name, result] of Object.entries(results)) {
    if (result?.detected > 0 || result?.updated > 0 || result?.resolved > 0) {
      console.log(`${name} risk check:`, result);
    }
  }
};

if (!isVercel) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);

    // Check scheduled task unlocks every minute
    cron.schedule("* * * * *", runScheduledUnlocks);

    // Run all five risk detectors every 2 minutes
    cron.schedule("*/2 * * * *", async () => {
      logIfChanged(await runRiskChecks());
    });
  });
}

export default app;
