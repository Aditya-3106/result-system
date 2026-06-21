import { api } from "@/lib/api/client";
import type { GradeRule } from "@school-result/types";

export const gradeRuleApi = {
  list: () => api.get<GradeRule[]>("/grade-rules"),
  get: (id: string) => api.get<GradeRule>(`/grade-rules/${id}`),
  create: (data: Partial<GradeRule>) => api.post<GradeRule>("/grade-rules", data),
  update: (id: string, data: Partial<GradeRule>) => api.patch<GradeRule>(`/grade-rules/${id}`, data),
  delete: (id: string) => api.delete<{ message: string }>(`/grade-rules/${id}`),
};
