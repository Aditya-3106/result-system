import { Router } from "express";
import type { Request, Response } from "express";
import { examService } from "./exam.service";
import { createExamSchema, updateExamSchema, examParamsSchema, addSubjectsSchema } from "./exam.validator";
import { validate } from "../../middleware/validate.middleware";
import { authMiddleware } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../middleware/tenant.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { sendSuccess, sendCreated } from "../../utils/response";
import { parsePagination, buildPaginationMeta } from "../../utils/pagination";
import { auditService } from "../audit/audit.service";
import { AuditAction } from "@school-result/types";
import { rosterService } from "../roster/roster.service";
import { excelService } from "../../services/excel.service";
import { uploadService } from "../uploads/upload.service";
import { resultService } from "../results/result.service";
import { pdfService } from "../pdf/pdf.service";
import { zipService } from "../../services/zip.service";
import { uploadExcel } from "../../middleware/upload.middleware";
import { storageProvider } from "../../storage/local-storage.provider";
import { ValidationError } from "../../errors";

const router = Router();
router.use(authMiddleware, tenantMiddleware);

// GET /api/exams
router.get("/", async (req: Request, res: Response) => {
  const pagination = parsePagination(req.query);
  const filters = { status: req.query.status as any };
  const { data, total } = await examService.list(req.user!.schoolId, pagination, filters);
  sendSuccess(res, data, 200, buildPaginationMeta(total, pagination));
});

// GET /api/exams/:id
router.get("/:id", validate(examParamsSchema), async (req: Request, res: Response) => {
  const exam = await examService.getById(req.user!.schoolId, (req.params.id as string));
  sendSuccess(res, exam);
});

// POST /api/exams
router.post("/", requireRole("SCHOOL_ADMIN"), validate(createExamSchema), async (req: Request, res: Response) => {
  const exam = await examService.create(req.user!.schoolId, req.user!.userId, req.body);
  await auditService.log({ schoolId: req.user!.schoolId, userId: req.user!.userId, action: AuditAction.EXAM_CREATED, entityType: "Exam", entityId: exam.id });
  sendCreated(res, exam);
});

// PATCH /api/exams/:id
router.patch("/:id", requireRole("SCHOOL_ADMIN"), validate(updateExamSchema), async (req: Request, res: Response) => {
  const exam = await examService.update(req.user!.schoolId, (req.params.id as string), req.body);
  await auditService.log({ schoolId: req.user!.schoolId, userId: req.user!.userId, action: AuditAction.EXAM_UPDATED, entityType: "Exam", entityId: (req.params.id as string) });
  sendSuccess(res, exam);
});

// POST /api/exams/:id/subjects
router.post("/:id/subjects", requireRole("SCHOOL_ADMIN"), validate(addSubjectsSchema), async (req: Request, res: Response) => {
  const exam = await examService.addSubjects(req.user!.schoolId, (req.params.id as string), req.body.subjectIds);
  sendSuccess(res, exam);
});

// POST /api/exams/:id/roster
router.post("/:id/roster", requireRole("SCHOOL_ADMIN"), validate(examParamsSchema), async (req: Request, res: Response) => {
  const roster = await rosterService.generateRoster(req.user!.schoolId, (req.params.id as string));
  await auditService.log({ schoolId: req.user!.schoolId, userId: req.user!.userId, action: AuditAction.ROSTER_GENERATED, entityType: "Exam", entityId: (req.params.id as string) as string, metadata: { count: roster.length } });
  sendCreated(res, { count: roster.length, roster });
});

// GET /api/exams/:id/roster
router.get("/:id/roster", validate(examParamsSchema), async (req: Request, res: Response) => {
  const roster = await rosterService.getRoster(req.user!.schoolId, (req.params.id as string));
  sendSuccess(res, roster);
});

// GET /api/exams/:id/template — download Excel template
router.get("/:id/template", validate(examParamsSchema), async (req: Request, res: Response) => {
  const buffer = await excelService.generateTemplate(req.user!.schoolId, (req.params.id as string));
  const exam = await examService.getById(req.user!.schoolId, (req.params.id as string));
  const fileName = `${exam.examName.replace(/\s+/g, "_")}_Marksheet.xlsx`;
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
  res.send(buffer);
});

// POST /api/exams/:id/upload — upload completed marksheet
router.post("/:id/upload", validate(examParamsSchema), uploadExcel, async (req: Request, res: Response) => {
  if (!req.file) throw new ValidationError("No file uploaded");
  const uploadJob = await uploadService.processUpload(
    req.user!.schoolId, (req.params.id as string), req.user!.userId, req.file
  );
  await auditService.log({ schoolId: req.user!.schoolId, userId: req.user!.userId, action: AuditAction.SHEET_UPLOADED, entityType: "UploadJob", entityId: uploadJob.id });
  sendCreated(res, uploadJob);
});

// GET /api/exams/:id/upload/:uploadId
router.get("/:id/upload/:uploadId", async (req: Request, res: Response) => {
  const job = await uploadService.getUploadJob(req.user!.schoolId, (req.params.uploadId as string));
  sendSuccess(res, job);
});

// POST /api/exams/:id/generate-results
router.post("/:id/generate-results", requireRole("SCHOOL_ADMIN"), validate(examParamsSchema), async (req: Request, res: Response) => {
  const job = await resultService.triggerResultGeneration(req.user!.schoolId, (req.params.id as string), req.user!.userId);
  await auditService.log({ schoolId: req.user!.schoolId, userId: req.user!.userId, action: AuditAction.RESULTS_GENERATED, entityType: "ResultGenerationJob", entityId: job.id });
  sendCreated(res, job);
});

// GET /api/exams/:id/results
router.get("/:id/results", validate(examParamsSchema), async (req: Request, res: Response) => {
  const pagination = parsePagination(req.query);
  const { data, total } = await resultService.listByExam(req.user!.schoolId, (req.params.id as string), pagination);
  sendSuccess(res, data, 200, buildPaginationMeta(total, pagination));
});

// GET /api/exams/:id/results/download — download ZIP of all PDFs
router.get("/:id/results/download", validate(examParamsSchema), async (req: Request, res: Response) => {
  const zipBuffer = await zipService.createExamResultsZip(req.user!.schoolId, (req.params.id as string));
  const exam = await examService.getById(req.user!.schoolId, (req.params.id as string));
  const fileName = `${exam.examName.replace(/\s+/g, "_")}_Results.zip`;
  await auditService.log({ schoolId: req.user!.schoolId, userId: req.user!.userId, action: AuditAction.ZIP_DOWNLOADED, entityType: "Exam", entityId: (req.params.id as string) });
  res.setHeader("Content-Type", "application/zip");
  res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
  res.send(zipBuffer);
});

export const examRoutes: import('express').Router = router;
