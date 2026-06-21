import { Router } from "express";
import type { Request, Response } from "express";
import { auditRepository } from "./audit.repository";
import { authMiddleware } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../middleware/tenant.middleware";
import { requireRole } from "../../middleware/role.middleware";
import { sendSuccess } from "../../utils/response";
import { parsePagination, buildPaginationMeta } from "../../utils/pagination";

const router = Router();

// GET /api/audit-logs
router.get(
  "/",
  authMiddleware,
  tenantMiddleware,
  requireRole("SCHOOL_ADMIN"),
  async (req: Request, res: Response) => {
    const pagination = parsePagination(req.query);
    const filters = {
      action: req.query.action as any as string | undefined,
      entityType: req.query.entityType as any as string | undefined,
    };

    const { data, total } = await auditRepository.findBySchool(
      req.user!.schoolId,
      pagination,
      filters
    );

    sendSuccess(res, data, 200, buildPaginationMeta(total, pagination));
  }
);

export const auditRoutes: import('express').Router = router;
