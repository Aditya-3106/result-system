import { examRepository } from "./exam.repository";
import { subjectRepository } from "../subjects/subject.repository";
import type { PaginationOptions } from "../../utils/pagination";
import { NotFoundError, ValidationError } from "../../errors";
import type { ExamStatus } from "@school-result/db";

export class ExamService {
  async list(schoolId: string, options: PaginationOptions, filters?: { status?: ExamStatus }) {
    const { data, total } = await examRepository.findBySchool(schoolId, options, filters);
    const mapped = data.map((exam) => ({
      ...exam,
      subjectCount: (exam as any)._count?.examSubjects ?? 0,
      rosterCount: (exam as any)._count?.examRosters ?? 0,
      _count: undefined,
    }));
    return { data: mapped, total };
  }

  async getById(schoolId: string, id: string) {
    const exam = await examRepository.findByIdAndSchool(id, schoolId);
    if (!exam) throw new NotFoundError("Exam", id);
    return exam;
  }

  async create(schoolId: string, userId: string, data: {
    examName: string; className: string; divisionName?: string; academicYear?: string; subjectIds: string[];
  }) {
    // Validate that all subject IDs belong to this school
    const subjects = await subjectRepository.findByIdsAndSchool(data.subjectIds, schoolId);
    if (subjects.length !== data.subjectIds.length) {
      throw new ValidationError("One or more subject IDs are invalid");
    }

    const { subjectIds, ...examData } = data;
    const exam = await examRepository.create(schoolId, userId, examData);
    await examRepository.addSubjects(schoolId, exam.id, subjectIds);

    return this.getById(schoolId, exam.id);
  }

  async update(schoolId: string, id: string, data: {
    examName?: string; className?: string; divisionName?: string; academicYear?: string; status?: ExamStatus;
  }) {
    const exam = await this.getById(schoolId, id);

    // Only allow updates in DRAFT status (unless transitioning status)
    if (exam.status !== "DRAFT" && !data.status) {
      throw new ValidationError("Cannot update exam that is not in DRAFT status");
    }

    // Validate status transitions
    if (data.status) {
      this.validateStatusTransition(exam.status, data.status);
    }

    await examRepository.update(id, schoolId, data);
    return this.getById(schoolId, id);
  }

  async addSubjects(schoolId: string, examId: string, subjectIds: string[]) {
    const exam = await this.getById(schoolId, examId);
    if (exam.status === "LOCKED") {
      throw new ValidationError("Cannot modify subjects on a locked exam");
    }

    const subjects = await subjectRepository.findByIdsAndSchool(subjectIds, schoolId);
    if (subjects.length !== subjectIds.length) {
      throw new ValidationError("One or more subject IDs are invalid");
    }

    await examRepository.addSubjects(schoolId, examId, subjectIds);
    return this.getById(schoolId, examId);
  }

  private validateStatusTransition(current: ExamStatus, next: ExamStatus): void {
    const allowed: Record<string, string[]> = {
      DRAFT: ["READY"],
      READY: ["DRAFT", "LOCKED"],
      LOCKED: [],
    };

    if (!allowed[current]?.includes(next)) {
      throw new ValidationError(
        `Cannot transition exam from '${current}' to '${next}'`
      );
    }
  }
}

export const examService = new ExamService();
