import type { PaginationMeta } from "@school-result/types";
import { APP_CONSTANTS } from "../config/constants";

export interface PaginationOptions {
  page: number;
  limit: number;
  skip: number;
}

/**
 * Parse pagination query params into options.
 */
export function parsePagination(query: {
  page?: string | number;
  limit?: string | number;
}): PaginationOptions {
  const page = Math.max(1, Number(query.page) || APP_CONSTANTS.DEFAULT_PAGE);
  const limit = Math.min(
    APP_CONSTANTS.MAX_LIMIT,
    Math.max(1, Number(query.limit) || APP_CONSTANTS.DEFAULT_LIMIT)
  );
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

/**
 * Build pagination metadata from total count and options.
 */
export function buildPaginationMeta(
  total: number,
  options: PaginationOptions
): PaginationMeta {
  return {
    page: options.page,
    limit: options.limit,
    total,
    totalPages: Math.ceil(total / options.limit),
  };
}
