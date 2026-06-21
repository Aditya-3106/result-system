import { prisma, type ExamStatus } from "@school-result/db";
import type { PaginationOptions } from "../../utils/pagination";

export class ExamRepository {
  async findBySchool(schoolId: string, options: PaginationOptions, filters?: { status?: ExamStatus }) {
    const where: any = { schoolId };
    if (filters?.status) where.status = filters.status;

    const [data, total] = await Promise.all([
      prisma.exam.findMany({
        where,
        skip: options.skip,
        take: options.limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: { select: { examSubjects: true, examRosters: true } },
        },
      }),
      prisma.exam.count({ where }),
    ]);

    return { data, total };
  }

  async findByIdAndSchool(id: string, schoolId: string) {
    return prisma.exam.findFirst({
      where: { id, schoolId },
      include: {
        examSubjects: {
          include: { subject: true },
          orderBy: { displayOrder: "asc" },
        },
        _count: { select: { examRosters: true, results: true } },
      },
    });
  }

  async create(schoolId: string, createdByUserId: string, data: {
    examName: string; className: string; divisionName?: string; academicYear?: string;
  }) {
    return prisma.exam.create({
      data: { schoolId, createdByUserId, ...data },
    });
  }

  async update(id: string, schoolId: string, data: {
    examName?: string; className?: string; divisionName?: string; academicYear?: string; status?: ExamStatus;
  }) {
    return prisma.exam.updateMany({ where: { id, schoolId }, data });
  }

  async addSubjects(schoolId: string, examId: string, subjectIds: string[]) {
    const data = subjectIds.map((subjectId, index) => ({
      schoolId,
      examId,
      subjectId,
      displayOrder: index,
    }));

    // Delete existing and re-create for idempotency
    await prisma.examSubject.deleteMany({ where: { examId, schoolId } });
    await prisma.examSubject.createMany({ data });
  }

  async getExamSubjects(examId: string, schoolId: string) {
    return prisma.examSubject.findMany({
      where: { examId, schoolId },
      include: { subject: true },
      orderBy: { displayOrder: "asc" },
    });
  }
}

export const examRepository = new ExamRepository();
