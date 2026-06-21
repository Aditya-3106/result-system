import { Router } from "express";
import type { Request, Response } from "express";
import { authService } from "./auth.service";
import {
  registerSchema,
  loginSchema,
  createTeacherSchema,
} from "./auth.validator";
import { validate } from "../../middleware/validate.middleware";
import { authMiddleware } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../middleware/tenant.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { sendSuccess, sendCreated } from "../../utils/response";
import { auditService } from "../audit/audit.service";
import { AuditAction } from "@school-result/types";

const router = Router();

// POST /api/auth/register
router.post(
  "/register",
  validate(registerSchema),
  async (req: Request, res: Response) => {
    const result = await authService.register(req.body);

    await auditService.log({
      schoolId: result.user.schoolId,
      userId: result.user.id,
      action: AuditAction.USER_REGISTERED,
      entityType: "User",
      entityId: result.user.id,
    });

    sendCreated(res, result);
  }
);

// POST /api/auth/login
router.post(
  "/login",
  validate(loginSchema),
  async (req: Request, res: Response) => {
    const result = await authService.login(req.body);

    await auditService.log({
      schoolId: result.user.schoolId,
      userId: result.user.id,
      action: AuditAction.USER_LOGGED_IN,
      entityType: "User",
      entityId: result.user.id,
    });

    sendSuccess(res, result);
  }
);

// GET /api/auth/me
router.get(
  "/me",
  authMiddleware,
  async (req: Request, res: Response) => {
    const profile = await authService.getProfile(req.user!.userId);
    sendSuccess(res, profile);
  }
);

// POST /api/auth/teachers
router.post(
  "/teachers",
  authMiddleware,
  tenantMiddleware,
  requireRole("SCHOOL_ADMIN"),
  validate(createTeacherSchema),
  async (req: Request, res: Response) => {
    const teacher = await authService.createTeacher(
      req.user!.schoolId,
      req.body
    );

    await auditService.log({
      schoolId: req.user!.schoolId,
      userId: req.user!.userId,
      action: AuditAction.TEACHER_CREATED,
      entityType: "User",
      entityId: teacher.id,
    });

    sendCreated(res, teacher);
  }
);

export const authRoutes: import('express').Router = router;
