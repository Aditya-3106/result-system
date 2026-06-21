import { gradeRepository } from "./grade.repository";
import { NotFoundError } from "../../errors";

export class GradeService {
  async list(schoolId: string) {
    return gradeRepository.findBySchool(schoolId);
  }

  async getById(schoolId: string, id: string) {
    const rule = await gradeRepository.findByIdAndSchool(id, schoolId);
    if (!rule) throw new NotFoundError("GradeRule", id);
    return rule;
  }

  async create(schoolId: string, data: { gradeName: string; minMarks: number; maxMarks: number; remarks?: string }) {
    return gradeRepository.create(schoolId, data);
  }

  async update(schoolId: string, id: string, data: { gradeName?: string; minMarks?: number; maxMarks?: number; remarks?: string }) {
    await this.getById(schoolId, id);
    await gradeRepository.update(id, schoolId, data);
    return this.getById(schoolId, id);
  }

  async delete(schoolId: string, id: string) {
    await this.getById(schoolId, id);
    await gradeRepository.delete(id, schoolId);
  }
}

export const gradeService = new GradeService();
