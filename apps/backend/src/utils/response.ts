import type { Response } from "express";
import type { ApiResponse, PaginationMeta } from "@school-result/types";

/**
 * Send a successful JSON response.
 */
export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  meta?: PaginationMeta
): void {
  const response: ApiResponse<T> = { success: true, data };
  if (meta) {
    response.meta = meta;
  }
  res.status(statusCode).json(response);
}

/**
 * Send a created (201) JSON response.
 */
export function sendCreated<T>(res: Response, data: T): void {
  sendSuccess(res, data, 201);
}

/**
 * Send a no-content (204) response.
 */
export function sendNoContent(res: Response): void {
  res.status(204).send();
}
