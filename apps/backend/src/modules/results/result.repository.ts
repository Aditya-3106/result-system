import { prisma } from "@school-result/db";
import type { PaginationOptions } from "../../utils/pagination";

export class ResultRepository {
  async findByExamAndSchool(examId: string, schoolId: string, options: PaginationOptions) {
    const where = { examId, schoolId };
    const [data, total] = await Promise.all([
      prisma.result.findMany({
        where,
        skip: options.skip,
        take: options.limit,
        orderBy: { createdAt: "desc" },
        include: { resultSubjects: true },
      }),
      prisma.result.count({ where }),
    ]);
    return { data, total };
  }

  async findByIdAndSchool(id: string, schoolId: string) {
    return prisma.result.findFirst({
      where: { id, schoolId },
      include: { resultSubjects: true },
    });
  }

  async findAllByExamAndSchool(examId: string, schoolId: string) {
    return prisma.result.findMany({
      where: { examId, schoolId },
      include: { resultSubjects: true },
      orderBy: { createdAt: "asc" },
    });
  }

  async createWithSubjects(data: {
    schoolId: string; examId: string; studentId: string; uploadJobId?: string;
    totalMarks: number; maxTotalMarks: number; percentage: number;
    grade: string; resultStatus: "PASS" | "FAIL"; resultSnapshotJson: any;
    subjects: Array<{
      subjectId: string; subjectName: string; maxMarks: number;
      passMarks: number; obtainedMarks: number; isPassed: boolean;
    }>;
  }) {
    const { subjects, ...resultData } = data;
    return prisma.result.create({
      data: {
        ...resultData,
        resultSubjects: {
          create: subjects,
        },
      },
      include: { resultSubjects: true },
    });
  }

  async deleteByExamAndSchool(examId: string, schoolId: string) {
    // Delete result subjects first (cascaded), then results
    await prisma.result.deleteMany({ where: { examId, schoolId } });
  }
}

export const resultRepository = new ResultRepository();
