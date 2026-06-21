import { prisma } from "@school-result/db";
import type { PaginationOptions } from "../../utils/pagination";

export class AuditRepository {
  async findBySchool(
    schoolId: string,
    options: PaginationOptions,
    filters?: { action?: string; entityType?: string }
  ) {
    const where: any = { schoolId };
    if (filters?.action) where.action = filters.action;
    if (filters?.entityType) where.entityType = filters.entityType;

    const [data, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip: options.skip,
        take: options.limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return { data, total };
  }
}

export const auditRepository = new AuditRepository();
