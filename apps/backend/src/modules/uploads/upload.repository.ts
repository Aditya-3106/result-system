import { prisma } from "@school-result/db";

export class UploadRepository {
  async create(data: {
    schoolId: string; examId: string; uploadedByUserId: string;
    originalFileName: string; storedFilePath: string;
  }) {
    return prisma.uploadJob.create({ data });
  }

  async findByIdAndSchool(id: string, schoolId: string) {
    return prisma.uploadJob.findFirst({
      where: { id, schoolId },
      include: { rowErrors: { orderBy: { rowNumber: "asc" } } },
    });
  }

  async findLatestValidatedByExam(examId: string, schoolId: string) {
    return prisma.uploadJob.findFirst({
      where: { examId, schoolId, status: "VALIDATED" },
      orderBy: { createdAt: "desc" },
    });
  }

  async updateStatus(id: string, data: {
    status: string; totalRows?: number; validRows?: number; invalidRows?: number;
  }) {
    return prisma.uploadJob.update({ where: { id }, data: data as any });
  }

  async createRowErrors(errors: Array<{
    uploadJobId: string; rowNumber: number; columnName?: string;
    message: string; severity: string;
  }>) {
    return prisma.uploadRowError.createMany({ data: errors as any });
  }

  async clearRowErrors(uploadJobId: string) {
    return prisma.uploadRowError.deleteMany({ where: { uploadJobId } });
  }
}

export const uploadRepository = new UploadRepository();
