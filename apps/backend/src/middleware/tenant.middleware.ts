import type { Request, Response, NextFunction } from "express";
import { AuthenticationError } from "../errors";

/**
 * Middleware that ensures schoolId is available from the authenticated user.
 * Must run AFTER authMiddleware.
 * schoolId is derived from JWT — never from request body/params.
 */
export function tenantMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user?.schoolId) {
    throw new AuthenticationError("Tenant context not available");
  }

  next();
}
