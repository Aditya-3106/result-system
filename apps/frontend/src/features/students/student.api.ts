import { api } from "@/lib/api/client";
import type { Student } from "@school-result/types";

export const studentApi = {
  list: (params?: { page?: number; limit?: number; search?: string; status?: string }) => {
    const q = new URLSearchParams();
    if (params?.page) q.append("page", String(params.page));
    if (params?.limit) q.append("limit", String(params.limit));
    if (params?.search) q.append("search", params.search);
    if (params?.status) q.append("status", params.status);
    return api.get<Student[]>(`/students?${q.toString()}`);
  },
  get: (id: string) => api.get<Student>(`/students/${id}`),
  create: (data: Partial<Student>) => api.post<Student>("/students", data),
  update: (id: string, data: Partial<Student>) => api.patch<Student>(`/students/${id}`, data),
  delete: (id: string) => api.delete<{ message: string }>(`/students/${id}`),
  import: (data: any[]) => api.post<{ created: number; skippedDuplicates: number }>("/students/import", data),
};
