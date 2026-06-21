import type { Request, Response, NextFunction } from "express";
import type { UserRole } from "@school-result/db";
import { AuthorizationError } from "../errors";

/**
 * Factory that creates role-guard middleware.
 * Pass one or more roles that are allowed to access the route.
 */
export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AuthorizationError("Authentication required");
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AuthorizationError(
        `Role '${req.user.role}' is not authorized for this action`
      );
    }

    next();
  };
}
