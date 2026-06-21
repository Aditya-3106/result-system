import { api } from "@/lib/api/client";
import type { Result, JobStatus } from "@school-result/types";

export const resultApi = {
  calculate: (examId: string) => api.post<{ message: string; batchId: string }>(`/exams/${examId}/results/calculate`),
  getCalculationStatus: (examId: string, batchId: string) => api.get<{ status: JobStatus; progress: number; message: string; error: string | null }>(`/exams/${examId}/results/calculate/status/${batchId}`),
  
  publish: (examId: string) => api.post<{ message: string; batchId: string }>(`/exams/${examId}/results/publish`),
  getPublishStatus: (examId: string, batchId: string) => api.get<{ status: JobStatus; progress: number; message: string; error: string | null }>(`/exams/${examId}/results/publish/status/${batchId}`),
  
  getResults: (examId: string, params?: { page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.page) q.append("page", String(params.page));
    if (params?.limit) q.append("limit", String(params.limit));
    return api.get<Result[]>(`/exams/${examId}/results?${q.toString()}`);
  },
};
