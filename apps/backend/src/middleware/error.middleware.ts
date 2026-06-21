import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors";
import { config } from "../config";

/**
 * Global error handler. Must be the last middleware registered.
 * Catches AppError subclasses and returns consistent JSON.
 * Unknown errors return a generic 500.
 */
export function errorMiddleware(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Handle our custom errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details ?? undefined,
      },
    });
    return;
  }

  // Handle Zod validation errors (thrown by validate middleware)
  if (err.name === "ZodError") {
    res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid request data",
        details: (err as any).issues,
      },
    });
    return;
  }

  // Handle multer errors (file upload)
  if (err.name === "MulterError") {
    res.status(400).json({
      success: false,
      error: {
        code: "UPLOAD_ERROR",
        message: (err as any).message || "File upload error",
      },
    });
    return;
  }

  // Log unknown errors
  console.error("Unhandled error:", err);

  // Never expose internals in production
  const message =
    config.NODE_ENV === "production"
      ? "An unexpected error occurred"
      : err.message;

  res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message,
    },
  });
}
