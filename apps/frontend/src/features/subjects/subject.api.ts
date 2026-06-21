import { api } from "@/lib/api/client";
import type { Subject } from "@school-result/types";

export const subjectApi = {
  list: (params?: { page?: number; limit?: number; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.page) q.append("page", String(params.page));
    if (params?.limit) q.append("limit", String(params.limit));
    if (params?.search) q.append("search", params.search);
    return api.get<Subject[]>(`/subjects?${q.toString()}`);
  },
  get: (id: string) => api.get<Subject>(`/subjects/${id}`),
  create: (data: Partial<Subject>) => api.post<Subject>("/subjects", data),
  update: (id: string, data: Partial<Subject>) => api.patch<Subject>(`/subjects/${id}`, data),
  delete: (id: string) => api.delete<{ message: string }>(`/subjects/${id}`),
};
