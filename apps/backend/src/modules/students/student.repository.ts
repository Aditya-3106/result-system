import { prisma, type StudentStatus } from "@school-result/db";
import type { PaginationOptions } from "../../utils/pagination";

export class StudentRepository {
  async findBySchool(
    schoolId: string,
    options: PaginationOptions,
    filters?: { status?: StudentStatus; search?: string }
  ) {
    const where: any = { schoolId, deletedAt: null };
    if (filters?.status) where.status = filters.status;
    if (filters?.search) {
      where.OR = [
        { fullName: { contains: filters.search, mode: "insensitive" } },
        { rollNumber: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.student.findMany({
        where,
        skip: options.skip,
        take: options.limit,
        orderBy: { rollNumber: "asc" },
      }),
      prisma.student.count({ where }),
    ]);

    return { data, total };
  }

  async findByIdAndSchool(id: string, schoolId: string) {
    return prisma.student.findFirst({
      where: { id, schoolId, deletedAt: null },
    });
  }

  async findActiveBySchool(schoolId: string) {
    return prisma.student.findMany({
      where: { schoolId, status: "ACTIVE", deletedAt: null },
      orderBy: { rollNumber: "asc" },
    });
  }

  async create(
    schoolId: string,
    data: { rollNumber: string; fullName: string }
  ) {
    return prisma.student.create({
      data: { schoolId, ...data },
    });
  }

  async createMany(
    schoolId: string,
    students: { rollNumber: string; fullName: string }[]
  ) {
    return prisma.student.createMany({
      data: students.map((s) => ({ schoolId, ...s })),
      skipDuplicates: true,
    });
  }

  async update(
    id: string,
    schoolId: string,
    data: { rollNumber?: string; fullName?: string; status?: StudentStatus }
  ) {
    return prisma.student.updateMany({
      where: { id, schoolId, deletedAt: null },
      data,
    });
  }

  async softDelete(id: string, schoolId: string) {
    return prisma.student.updateMany({
      where: { id, schoolId, deletedAt: null },
      data: { deletedAt: new Date(), status: "INACTIVE" },
    });
  }
}

export const studentRepository = new StudentRepository();
