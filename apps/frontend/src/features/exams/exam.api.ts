import { api } from "@/lib/api/client";
import type { Exam } from "@school-result/types";

export const examApi = {
  list: (params?: { page?: number; limit?: number; search?: string; status?: string }) => {
    const q = new URLSearchParams();
    if (params?.page) q.append("page", String(params.page));
    if (params?.limit) q.append("limit", String(params.limit));
    if (params?.search) q.append("search", params.search);
    if (params?.status) q.append("status", params.status);
    return api.get<Exam[]>(`/exams?${q.toString()}`);
  },
  get: (id: string) => api.get<Exam>(`/exams/${id}`),
  create: (data: Partial<Exam>) => api.post<Exam>("/exams", data),
  update: (id: string, data: Partial<Exam>) => api.patch<Exam>(`/exams/${id}`, data),
  updateStatus: (id: string, status: "DRAFT" | "PUBLISHED" | "COMPLETED") => api.patch<{ message: string }>(`/exams/${id}/status`, { status }),
  delete: (id: string) => api.delete<{ message: string }>(`/exams/${id}`),
};
