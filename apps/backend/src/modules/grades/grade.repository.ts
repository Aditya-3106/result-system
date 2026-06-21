import { prisma } from "@school-result/db";

export class GradeRepository {
  async findBySchool(schoolId: string) {
    return prisma.gradeRule.findMany({
      where: { schoolId },
      orderBy: { minMarks: "asc" },
    });
  }

  async findByIdAndSchool(id: string, schoolId: string) {
    return prisma.gradeRule.findFirst({ where: { id, schoolId } });
  }

  async create(schoolId: string, data: { gradeName: string; minMarks: number; maxMarks: number; remarks?: string }) {
    return prisma.gradeRule.create({ data: { schoolId, ...data } });
  }

  async update(id: string, schoolId: string, data: { gradeName?: string; minMarks?: number; maxMarks?: number; remarks?: string }) {
    return prisma.gradeRule.updateMany({ where: { id, schoolId }, data });
  }

  async delete(id: string, schoolId: string) {
    return prisma.gradeRule.deleteMany({ where: { id, schoolId } });
  }
}

export const gradeRepository = new GradeRepository();
