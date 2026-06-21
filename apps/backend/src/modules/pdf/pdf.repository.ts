import { prisma } from "@school-result/db";

export class PdfRepository {
  async findByResultAndSchool(resultId: string, schoolId: string) {
    return prisma.generatedPdf.findFirst({
      where: { resultId, schoolId },
      orderBy: { createdAt: "desc" },
    });
  }

  async findByExamAndSchool(examId: string, schoolId: string) {
    return prisma.generatedPdf.findMany({
      where: { schoolId, result: { examId } },
      orderBy: { createdAt: "desc" },
    });
  }

  async create(data: {
    schoolId: string; resultId: string; templateId: string;
    filePath: string; fileName: string;
  }) {
    return prisma.generatedPdf.create({ data });
  }
}

export const pdfRepository = new PdfRepository();
