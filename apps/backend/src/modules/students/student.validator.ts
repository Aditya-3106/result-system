import { z } from "zod";

export const createStudentSchema = z.object({
  body: z.object({
    rollNumber: z.string().min(1).max(50),
    fullName: z.string().min(1).max(200),
  }),
});

export const updateStudentSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    rollNumber: z.string().min(1).max(50).optional(),
    fullName: z.string().min(1).max(200).optional(),
    status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  }),
});

export const importStudentsSchema = z.object({
  body: z.object({
    students: z
      .array(
        z.object({
          rollNumber: z.string().min(1).max(50),
          fullName: z.string().min(1).max(200),
        })
      )
      .min(1)
      .max(500),
  }),
});

export const studentParamsSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
});
