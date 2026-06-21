import { Router } from "express";
import type { Request, Response } from "express";
import { studentService } from "./student.service";
import {
  createStudentSchema,
  updateStudentSchema,
  importStudentsSchema,
  studentParamsSchema,
} from "./student.validator";
import { validate } from "../../middleware/validate.middleware";
import { authMiddleware } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../middleware/tenant.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { sendSuccess, sendCreated, sendNoContent } from "../../utils/response";
import { parsePagination, buildPaginationMeta } from "../../utils/pagination";
import { auditService } from "../audit/audit.service";
import { AuditAction } from "@school-result/types";

const router = Router();

// All student routes require authentication + tenant scoping
router.use(authMiddleware, tenantMiddleware);

// GET /api/students
router.get("/", async (req: Request, res: Response) => {
  const pagination = parsePagination(req.query);
  const filters = {
    status: req.query.status as any,
    search: req.query.search as any as string | undefined,
  };

  const { data, total } = await studentService.list(
    req.user!.schoolId,
    pagination,
    filters
  );

  sendSuccess(res, data, 200, buildPaginationMeta(total, pagination));
});

// GET /api/students/:id
router.get(
  "/:id",
  validate(studentParamsSchema),
  async (req: Request, res: Response) => {
    const student = await studentService.getById(
      req.user!.schoolId,
      (req.params.id as string)
    );
    sendSuccess(res, student);
  }
);

// POST /api/students
router.post(
  "/",
  requireRole("SCHOOL_ADMIN"),
  validate(createStudentSchema),
  async (req: Request, res: Response) => {
    const student = await studentService.create(req.user!.schoolId, req.body);

    await auditService.log({
      schoolId: req.user!.schoolId,
      userId: req.user!.userId,
      action: AuditAction.STUDENT_CREATED,
      entityType: "Student",
      entityId: student.id,
    });

    sendCreated(res, student);
  }
);

// POST /api/students/import
router.post(
  "/import",
  requireRole("SCHOOL_ADMIN"),
  validate(importStudentsSchema),
  async (req: Request, res: Response) => {
    const result = await studentService.bulkImport(
      req.user!.schoolId,
      req.body.students
    );

    await auditService.log({
      schoolId: req.user!.schoolId,
      userId: req.user!.userId,
      action: AuditAction.STUDENT_IMPORTED,
      entityType: "Student",
      metadata: { imported: result.imported, total: result.total },
    });

    sendCreated(res, result);
  }
);

// PATCH /api/students/:id
router.patch(
  "/:id",
  requireRole("SCHOOL_ADMIN"),
  validate(updateStudentSchema),
  async (req: Request, res: Response) => {
    const student = await studentService.update(
      req.user!.schoolId,
      (req.params.id as string),
      req.body
    );

    await auditService.log({
      schoolId: req.user!.schoolId,
      userId: req.user!.userId,
      action: AuditAction.STUDENT_UPDATED,
      entityType: "Student",
      entityId: (req.params.id as string) as string,
    });

    sendSuccess(res, student);
  }
);

// DELETE /api/students/:id
router.delete(
  "/:id",
  requireRole("SCHOOL_ADMIN"),
  validate(studentParamsSchema),
  async (req: Request, res: Response) => {
    await studentService.delete(req.user!.schoolId, (req.params.id as string));

    await auditService.log({
      schoolId: req.user!.schoolId,
      userId: req.user!.userId,
      action: AuditAction.STUDENT_DELETED,
      entityType: "Student",
      entityId: (req.params.id as string) as string,
    });

    sendNoContent(res);
  }
);

export const studentRoutes: import('express').Router = router;
