import { z } from "zod";

export const registerSchema = z.object({
  body: z.object({
    schoolName: z.string().min(2).max(200),
    schoolCode: z
      .string()
      .min(2)
      .max(50)
      .regex(
        /^[a-zA-Z0-9-]+$/,
        "School code must contain only letters, numbers, and hyphens"
      ),
    schoolAddress: z.string().max(500).optional(),
    userName: z.string().min(2).max(100),
    email: z.string().email(),
    password: z.string().min(8).max(128),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
});

export const createTeacherSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    email: z.string().email(),
    password: z.string().min(8).max(128),
  }),
});
