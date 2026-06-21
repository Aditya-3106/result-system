import { prisma } from "@school-result/db";

export class RosterRepository {
  async findByExamAndSchool(examId: string, schoolId: string) {
    return prisma.examRoster.findMany({
      where: { examId, schoolId },
      orderBy: { rollNumberSnapshot: "asc" },
    });
  }

  async deleteByExamAndSchool(examId: string, schoolId: string) {
    return prisma.examRoster.deleteMany({ where: { examId, schoolId } });
  }

  async createMany(data: Array<{
    schoolId: string; examId: string; studentId: string;
    rollNumberSnapshot: string; studentNameSnapshot: string;
  }>) {
    return prisma.examRoster.createMany({ data });
  }
}

export const rosterRepository = new RosterRepository();
