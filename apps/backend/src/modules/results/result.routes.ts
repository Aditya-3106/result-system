import { Router } from "express";
import type { Request, Response } from "express";
import { resultService } from "./result.service";
import { pdfService } from "../pdf/pdf.service";
import { authMiddleware } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../middleware/tenant.middleware";
import { sendSuccess } from "../../utils/response";
import { auditService } from "../audit/audit.service";
import { AuditAction } from "@school-result/types";

const router = Router();
router.use(authMiddleware, tenantMiddleware);

// GET /api/results/:id
router.get("/:id", async (req: Request, res: Response) => {
  const result = await resultService.getById(req.user!.schoolId, (req.params.id as string));
  sendSuccess(res, result);
});

// GET /api/results/:id/pdf
router.get("/:id/pdf", async (req: Request, res: Response) => {
  const { buffer, fileName } = await pdfService.getOrGeneratePdf(
    req.user!.schoolId,
    (req.params.id as string)
  );

  await auditService.log({
    schoolId: req.user!.schoolId,
    userId: req.user!.userId,
    action: AuditAction.PDF_DOWNLOADED,
    entityType: "Result",
    entityId: (req.params.id as string) as string,
  });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
  res.send(buffer);
});

// POST /api/results/:id/generate-pdf
router.post("/:id/generate-pdf", async (req: Request, res: Response) => {
  const pdf = await pdfService.generateForResult(
    req.user!.schoolId,
    (req.params.id as string)
  );

  await auditService.log({
    schoolId: req.user!.schoolId,
    userId: req.user!.userId,
    action: AuditAction.PDF_GENERATED,
    entityType: "GeneratedPdf",
    entityId: pdf.id,
  });

  sendSuccess(res, pdf);
});

export const resultRoutes: import('express').Router = router;
