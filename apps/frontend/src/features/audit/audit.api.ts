import { api } from "@/lib/api/client";
import type { AuditLog } from "@school-result/types";

export const auditApi = {
  list: (params?: { page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.page) q.append("page", String(params.page));
    if (params?.limit) q.append("limit", String(params.limit));
    return api.get<AuditLog[]>(`/audit-logs?${q.toString()}`);
  },
};
