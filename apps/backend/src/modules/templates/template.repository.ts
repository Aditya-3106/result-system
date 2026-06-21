import { prisma } from "@school-result/db";

export class TemplateRepository {
  async findBySchool(schoolId: string) {
    return prisma.resultTemplate.findMany({
      where: { schoolId },
      orderBy: [{ templateName: "asc" }, { templateVersion: "desc" }],
    });
  }

  async findByIdAndSchool(id: string, schoolId: string) {
    return prisma.resultTemplate.findFirst({ where: { id, schoolId } });
  }

  async findDefaultBySchool(schoolId: string) {
    return prisma.resultTemplate.findFirst({
      where: { schoolId, isDefault: true },
      orderBy: { templateVersion: "desc" },
    });
  }

  async findLatestByNameAndSchool(templateName: string, schoolId: string) {
    return prisma.resultTemplate.findFirst({
      where: { schoolId, templateName },
      orderBy: { templateVersion: "desc" },
    });
  }

  async create(data: {
    schoolId: string; templateName: string; templateVersion: number;
    htmlContent: string; cssContent?: string; configJson?: any; isDefault?: boolean;
  }) {
    return prisma.resultTemplate.create({ data });
  }

  async clearDefault(schoolId: string) {
    await prisma.resultTemplate.updateMany({
      where: { schoolId, isDefault: true },
      data: { isDefault: false },
    });
  }
}

export const templateRepository = new TemplateRepository();
