import { prisma } from "@school-result/db";

export interface AuditLogParams {
  schoolId: string;
  userId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
}

export class AuditService {
  /**
   * Create an audit log entry. Fire-and-forget — errors are logged but do not
   * propagate to the caller so audit failures never break the main flow.
   */
  async log(params: AuditLogParams): Promise<void> {
    try {
      await prisma.auditLog.create({
        data: {
          schoolId: params.schoolId,
          userId: params.userId ?? null,
          action: params.action,
          entityType: params.entityType,
          entityId: params.entityId ?? null,
          metadataJson: (params.metadata as any) ?? null,
        },
      });
    } catch (err) {
      console.error("Failed to write audit log:", err);
    }
  }
}

export const auditService = new AuditService();
