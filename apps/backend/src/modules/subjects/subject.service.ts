import { subjectRepository } from "./subject.repository";
import type { PaginationOptions } from "../../utils/pagination";
import { NotFoundError, ValidationError } from "../../errors";

export class SubjectService {
  async list(schoolId: string, options: PaginationOptions) {
    return subjectRepository.findBySchool(schoolId, options);
  }

  async getById(schoolId: string, id: string) {
    const subject = await subjectRepository.findByIdAndSchool(id, schoolId);
    if (!subject) throw new NotFoundError("Subject", id);
    return subject;
  }

  async create(schoolId: string, data: {
    name: string; code?: string; maxMarks: number; passMarks: number; displayOrder?: number;
  }) {
    try {
      return await subjectRepository.create(schoolId, data);
    } catch (err: any) {
      if (err.code === "P2002") {
        throw new ValidationError(`Subject '${data.name}' already exists`);
      }
      throw err;
    }
  }

  async update(schoolId: string, id: string, data: {
    name?: string; code?: string; maxMarks?: number; passMarks?: number; displayOrder?: number;
  }) {
    await this.getById(schoolId, id);
    await subjectRepository.update(id, schoolId, data);
    return this.getById(schoolId, id);
  }

  async delete(schoolId: string, id: string) {
    await this.getById(schoolId, id);
    await subjectRepository.delete(id, schoolId);
  }
}

export const subjectService = new SubjectService();
