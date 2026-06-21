import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { AuthenticationError } from "../errors";
import type { UserRole } from "@school-result/db";

interface JwtPayload {
  userId: string;
  schoolId: string;
  role: UserRole;
}

/**
 * Middleware that verifies JWT token and attaches user context to request.
 * Rejects with 401 if token is missing or invalid.
 */
export function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    throw new AuthenticationError("Missing or invalid authorization header");
  }

  const token = authHeader.slice(7);

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET) as JwtPayload;

    req.user = {
      userId: decoded.userId,
      schoolId: decoded.schoolId,
      role: decoded.role,
    };

    next();
  } catch {
    throw new AuthenticationError("Invalid or expired token");
  }
}
