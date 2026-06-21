import { Router } from "express";
import type { Request, Response } from "express";
import { templateService } from "./template.service";
import { createTemplateSchema, updateTemplateSchema, templateParamsSchema, previewTemplateSchema } from "./template.validator";
import { validate } from "../../middleware/validate.middleware";
import { authMiddleware } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../middleware/tenant.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { sendSuccess, sendCreated } from "../../utils/response";
import { auditService } from "../audit/audit.service";
import { pdfService } from "../pdf/pdf.service";
import { AuditAction } from "@school-result/types";

const router = Router();
router.use(authMiddleware, tenantMiddleware, requireRole("SCHOOL_ADMIN"));

// GET /api/templates
router.get("/", async (req: Request, res: Response) => {
  const templates = await templateService.list(req.user!.schoolId);
  sendSuccess(res, templates);
});

// GET /api/templates/:id
router.get("/:id", validate(templateParamsSchema), async (req: Request, res: Response) => {
  const template = await templateService.getById(req.user!.schoolId, (req.params.id as string));
  sendSuccess(res, template);
});

// POST /api/templates
router.post("/", validate(createTemplateSchema), async (req: Request, res: Response) => {
  const template = await templateService.create(req.user!.schoolId, req.body);
  await auditService.log({ schoolId: req.user!.schoolId, userId: req.user!.userId, action: AuditAction.TEMPLATE_CREATED, entityType: "ResultTemplate", entityId: template.id });
  sendCreated(res, template);
});

// PATCH /api/templates/:id — creates a new version
router.patch("/:id", validate(updateTemplateSchema), async (req: Request, res: Response) => {
  const template = await templateService.update(req.user!.schoolId, (req.params.id as string), req.body);
  await auditService.log({ schoolId: req.user!.schoolId, userId: req.user!.userId, action: AuditAction.TEMPLATE_UPDATED, entityType: "ResultTemplate", entityId: template.id });
  sendSuccess(res, template);
});

// POST /api/templates/:id/set-default
router.post("/:id/set-default", validate(templateParamsSchema), async (req: Request, res: Response) => {
  const template = await templateService.setDefault(req.user!.schoolId, (req.params.id as string));
  sendSuccess(res, template);
});

// POST /api/templates/:id/preview
router.post("/:id/preview", validate(previewTemplateSchema), async (req: Request, res: Response) => {
  const pdfBuffer = await pdfService.previewTemplate(
    req.user!.schoolId,
    (req.params.id as string),
    req.body.resultId
  );

  await auditService.log({ schoolId: req.user!.schoolId, userId: req.user!.userId, action: AuditAction.TEMPLATE_PREVIEWED, entityType: "ResultTemplate", entityId: (req.params.id as string) });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", 'inline; filename="preview.pdf"');
  res.send(pdfBuffer);
});

export const templateRoutes: import('express').Router = router;
