import { z } from "zod";

export const createExamSchema = z.object({
  body: z.object({
    examName: z.string().min(1).max(200),
    className: z.string().min(1).max(100),
    divisionName: z.string().max(100).optional(),
    academicYear: z.string().max(20).optional(),
    subjectIds: z.array(z.string().min(1)).min(1),
  }),
});

export const updateExamSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    examName: z.string().min(1).max(200).optional(),
    className: z.string().min(1).max(100).optional(),
    divisionName: z.string().max(100).optional(),
    academicYear: z.string().max(20).optional(),
    status: z.enum(["DRAFT", "READY", "LOCKED"]).optional(),
  }),
});

export const examParamsSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
});

export const addSubjectsSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    subjectIds: z.array(z.string().min(1)).min(1),
  }),
});
