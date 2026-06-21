import { api } from "@/lib/api/client";
import type { Mark } from "@school-result/types";

export const markApi = {
  getSubjectMarks: (examId: string, subjectId: string) => 
    api.get<Mark[]>(`/exams/${examId}/subjects/${subjectId}/marks`),
    
  upsertSubjectMarks: (examId: string, subjectId: string, marks: { studentId: string; obtainedMarks: number; isAbsent: boolean; remarks?: string }[]) => 
    api.post<{ count: number }>(`/exams/${examId}/subjects/${subjectId}/marks`, { marks }),
};
