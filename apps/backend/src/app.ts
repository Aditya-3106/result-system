import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { errorMiddleware } from "./middleware/error.middleware";
import { config } from "./config";

// Route imports
import { authRoutes } from "./modules/auth/auth.routes";
import { studentRoutes } from "./modules/students/student.routes";
import { subjectRoutes } from "./modules/subjects/subject.routes";
import { examRoutes } from "./modules/exams/exam.routes";
import { gradeRoutes } from "./modules/grades/grade.routes";
import { templateRoutes } from "./modules/templates/template.routes";
import { resultRoutes } from "./modules/results/result.routes";
import { auditRoutes } from "./modules/audit/audit.routes";

const app: express.Application = express();

// ─── Global Middleware ──────────────────────────────────
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

if (config.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// ─── Health Check ───────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    data: {
      status: "healthy",
      timestamp: new Date().toISOString(),
      environment: config.NODE_ENV,
    },
  });
});

// ─── API Routes ─────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/grade-rules", gradeRoutes);
app.use("/api/templates", templateRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/audit-logs", auditRoutes);

// ─── 404 Handler ────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: "NOT_FOUND",
      message: "The requested endpoint does not exist",
    },
  });
});

// ─── Error Handler (must be last) ───────────────────────
app.use(errorMiddleware);

export { app };
