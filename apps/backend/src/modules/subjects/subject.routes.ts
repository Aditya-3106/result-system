import { Router } from "express";
import type { Request, Response } from "express";
import { subjectService } from "./subject.service";
import { createSubjectSchema, updateSubjectSchema, subjectParamsSchema } from "./subject.validator";
import { validate } from "../../middleware/validate.middleware";
import { authMiddleware } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../middleware/tenant.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { sendSuccess, sendCreated, sendNoContent } from "../../utils/response";
import { parsePagination, buildPaginationMeta } from "../../utils/pagination";
import { auditService } from "../audit/audit.service";
import { AuditAction } from "@school-result/types";

const router = Router();
router.use(authMiddleware, tenantMiddleware);

// GET /api/subjects
router.get("/", async (req: Request, res: Response) => {
  const pagination = parsePagination(req.query);
  const { data, total } = await subjectService.list(req.user!.schoolId, pagination);
  sendSuccess(res, data, 200, buildPaginationMeta(total, pagination));
});

// GET /api/subjects/:id
router.get("/:id", validate(subjectParamsSchema), async (req: Request, res: Response) => {
  const subject = await subjectService.getById(req.user!.schoolId, (req.params.id as string));
  sendSuccess(res, subject);
});

// POST /api/subjects
router.post("/", requireRole("SCHOOL_ADMIN"), validate(createSubjectSchema), async (req: Request, res: Response) => {
  const subject = await subjectService.create(req.user!.schoolId, req.body);
  await auditService.log({ schoolId: req.user!.schoolId, userId: req.user!.userId, action: AuditAction.SUBJECT_CREATED, entityType: "Subject", entityId: subject.id });
  sendCreated(res, subject);
});

// PATCH /api/subjects/:id
router.patch("/:id", requireRole("SCHOOL_ADMIN"), validate(updateSubjectSchema), async (req: Request, res: Response) => {
  const subject = await subjectService.update(req.user!.schoolId, (req.params.id as string), req.body);
  await auditService.log({ schoolId: req.user!.schoolId, userId: req.user!.userId, action: AuditAction.SUBJECT_UPDATED, entityType: "Subject", entityId: (req.params.id as string) });
  sendSuccess(res, subject);
});

// DELETE /api/subjects/:id
router.delete("/:id", requireRole("SCHOOL_ADMIN"), validate(subjectParamsSchema), async (req: Request, res: Response) => {
  await subjectService.delete(req.user!.schoolId, (req.params.id as string));
  await auditService.log({ schoolId: req.user!.schoolId, userId: req.user!.userId, action: AuditAction.SUBJECT_DELETED, entityType: "Subject", entityId: (req.params.id as string) });
  sendNoContent(res);
});

export const subjectRoutes: import('express').Router = router;
