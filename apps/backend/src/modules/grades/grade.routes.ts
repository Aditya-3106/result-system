import { Router } from "express";
import type { Request, Response } from "express";
import { gradeService } from "./grade.service";
import { createGradeRuleSchema, updateGradeRuleSchema, gradeRuleParamsSchema } from "./grade.validator";
import { validate } from "../../middleware/validate.middleware";
import { authMiddleware } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../middleware/tenant.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { sendSuccess, sendCreated, sendNoContent } from "../../utils/response";
import { auditService } from "../audit/audit.service";
import { AuditAction } from "@school-result/types";

const router = Router();
router.use(authMiddleware, tenantMiddleware);

// GET /api/grade-rules
router.get("/", async (req: Request, res: Response) => {
  const rules = await gradeService.list(req.user!.schoolId);
  sendSuccess(res, rules);
});

// POST /api/grade-rules
router.post("/", requireRole("SCHOOL_ADMIN"), validate(createGradeRuleSchema), async (req: Request, res: Response) => {
  const rule = await gradeService.create(req.user!.schoolId, req.body);
  await auditService.log({ schoolId: req.user!.schoolId, userId: req.user!.userId, action: AuditAction.GRADE_RULE_CREATED, entityType: "GradeRule", entityId: rule.id });
  sendCreated(res, rule);
});

// PATCH /api/grade-rules/:id
router.patch("/:id", requireRole("SCHOOL_ADMIN"), validate(updateGradeRuleSchema), async (req: Request, res: Response) => {
  const rule = await gradeService.update(req.user!.schoolId, (req.params.id as string), req.body);
  await auditService.log({ schoolId: req.user!.schoolId, userId: req.user!.userId, action: AuditAction.GRADE_RULE_UPDATED, entityType: "GradeRule", entityId: (req.params.id as string) });
  sendSuccess(res, rule);
});

// DELETE /api/grade-rules/:id
router.delete("/:id", requireRole("SCHOOL_ADMIN"), validate(gradeRuleParamsSchema), async (req: Request, res: Response) => {
  await gradeService.delete(req.user!.schoolId, (req.params.id as string));
  await auditService.log({ schoolId: req.user!.schoolId, userId: req.user!.userId, action: AuditAction.GRADE_RULE_DELETED, entityType: "GradeRule", entityId: (req.params.id as string) });
  sendNoContent(res);
});

export const gradeRoutes: import('express').Router = router;
