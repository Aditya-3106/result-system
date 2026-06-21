import { z } from "zod";

export const createGradeRuleSchema = z.object({
  body: z.object({
    gradeName: z.string().min(1).max(10),
    minMarks: z.number().nonnegative().max(100),
    maxMarks: z.number().nonnegative().max(100),
    remarks: z.string().max(200).optional(),
  }).refine(data => data.minMarks <= data.maxMarks, {
    message: "minMarks must be less than or equal to maxMarks",
  }),
});

export const updateGradeRuleSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    gradeName: z.string().min(1).max(10).optional(),
    minMarks: z.number().nonnegative().max(100).optional(),
    maxMarks: z.number().nonnegative().max(100).optional(),
    remarks: z.string().max(200).optional(),
  }),
});

export const gradeRuleParamsSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
});
