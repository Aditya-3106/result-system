import { studentRepository } from "./student.repository";
import type { PaginationOptions } from "../../utils/pagination";
import { NotFoundError, ValidationError, ImportError } from "../../errors";
import type { StudentStatus } from "@school-result/db";

export class StudentService {
  async list(
    schoolId: string,
    options: PaginationOptions,
    filters?: { status?: StudentStatus; search?: string }
  ) {
    return studentRepository.findBySchool(schoolId, options, filters);
  }

  async getById(schoolId: string, id: string) {
    const student = await studentRepository.findByIdAndSchool(id, schoolId);
    if (!student) throw new NotFoundError("Student", id);
    return student;
  }

  async create(schoolId: string, data: { rollNumber: string; fullName: string }) {
    try {
      return await studentRepository.create(schoolId, data);
    } catch (err: any) {
      if (err.code === "P2002") {
        throw new ValidationError(
          `Student with roll number '${data.rollNumber}' already exists`
        );
      }
      throw err;
    }
  }

  async bulkImport(
    schoolId: string,
    students: { rollNumber: string; fullName: string }[]
  ) {
    // Check for duplicates in the input
    const rollNumbers = students.map((s) => s.rollNumber);
    const uniqueRolls = new Set(rollNumbers);
    if (uniqueRolls.size !== rollNumbers.length) {
      throw new ImportError("Duplicate roll numbers found in import data");
    }

    const result = await studentRepository.createMany(schoolId, students);
    return {
      imported: result.count,
      total: students.length,
      skipped: students.length - result.count,
    };
  }

  async update(
    schoolId: string,
    id: string,
    data: { rollNumber?: string; fullName?: string; status?: StudentStatus }
  ) {
    await this.getById(schoolId, id); // ensure exists
    try {
      await studentRepository.update(id, schoolId, data);
    } catch (err: any) {
      if (err.code === "P2002") {
        throw new ValidationError(
          `Student with roll number '${data.rollNumber}' already exists`
        );
      }
      throw err;
    }
    return this.getById(schoolId, id);
  }

  async delete(schoolId: string, id: string) {
    await this.getById(schoolId, id);
    await studentRepository.softDelete(id, schoolId);
  }
}

export const studentService = new StudentService();
