import { z } from "zod";

export const createSubjectSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(200),
    code: z.string().max(20).optional(),
    maxMarks: z.number().positive().max(1000),
    passMarks: z.number().nonnegative().max(1000),
    displayOrder: z.number().int().nonnegative().optional(),
  }).refine(data => data.passMarks <= data.maxMarks, {
    message: "Pass marks cannot exceed max marks",
  }),
});

export const updateSubjectSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    name: z.string().min(1).max(200).optional(),
    code: z.string().max(20).optional(),
    maxMarks: z.number().positive().max(1000).optional(),
    passMarks: z.number().nonnegative().max(1000).optional(),
    displayOrder: z.number().int().nonnegative().optional(),
  }),
});

export const subjectParamsSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
});
