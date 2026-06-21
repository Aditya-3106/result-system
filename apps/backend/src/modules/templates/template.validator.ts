import { z } from "zod";

const templateConfigSchema = z.object({
  primaryColor: z.string().default("#1a365d"),
  secondaryColor: z.string().default("#2b6cb0"),
  borderStyle: z.enum(["solid", "double", "none"]).default("solid"),
  showLogo: z.boolean().default(true),
  showWatermark: z.boolean().default(false),
  watermarkText: z.string().default("OFFICIAL"),
  headerAlignment: z.enum(["left", "center", "right"]).default("center"),
  tableStyle: z.enum(["bordered", "striped", "minimal"]).default("bordered"),
  fontScale: z.number().min(0.5).max(2).default(1),
  showRemarks: z.boolean().default(true),
  showRank: z.boolean().default(false),
  signatureLabels: z.array(z.string()).default(["Class Teacher", "Principal"]),
  pageSize: z.enum(["A4", "Letter"]).default("A4"),
}).partial();

export const createTemplateSchema = z.object({
  body: z.object({
    templateName: z.string().min(1).max(100),
    htmlContent: z.string().min(10),
    cssContent: z.string().optional(),
    configJson: templateConfigSchema.optional(),
    isDefault: z.boolean().optional(),
  }),
});

export const updateTemplateSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    htmlContent: z.string().min(10).optional(),
    cssContent: z.string().optional(),
    configJson: templateConfigSchema.optional(),
    isDefault: z.boolean().optional(),
  }),
});

export const templateParamsSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
});

export const previewTemplateSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    resultId: z.string().optional(),
    sampleData: z.boolean().optional(),
  }),
});
