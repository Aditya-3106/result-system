import { prisma } from "@school-result/db";
import type { PaginationOptions } from "../../utils/pagination";

export class SubjectRepository {
  async findBySchool(schoolId: string, options: PaginationOptions) {
    const where = { schoolId };
    const [data, total] = await Promise.all([
      prisma.subject.findMany({
        where,
        skip: options.skip,
        take: options.limit,
        orderBy: { displayOrder: "asc" },
      }),
      prisma.subject.count({ where }),
    ]);
    return { data, total };
  }

  async findAllBySchool(schoolId: string) {
    return prisma.subject.findMany({
      where: { schoolId },
      orderBy: { displayOrder: "asc" },
    });
  }

  async findByIdAndSchool(id: string, schoolId: string) {
    return prisma.subject.findFirst({ where: { id, schoolId } });
  }

  async findByIdsAndSchool(ids: string[], schoolId: string) {
    return prisma.subject.findMany({
      where: { id: { in: ids }, schoolId },
      orderBy: { displayOrder: "asc" },
    });
  }

  async create(schoolId: string, data: {
    name: string; code?: string; maxMarks: number; passMarks: number; displayOrder?: number;
  }) {
    return prisma.subject.create({ data: { schoolId, ...data } });
  }

  async update(id: string, schoolId: string, data: {
    name?: string; code?: string; maxMarks?: number; passMarks?: number; displayOrder?: number;
  }) {
    return prisma.subject.updateMany({ where: { id, schoolId }, data });
  }

  async delete(id: string, schoolId: string) {
    return prisma.subject.deleteMany({ where: { id, schoolId } });
  }
}

export const subjectRepository = new SubjectRepository();
