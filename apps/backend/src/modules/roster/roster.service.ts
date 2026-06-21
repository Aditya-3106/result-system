import { rosterRepository } from "./roster.repository";
import { studentRepository } from "../students/student.repository";
import { examRepository } from "../exams/exam.repository";
import { NotFoundError, ValidationError } from "../../errors";

export class RosterService {
  /**
   * Generate a roster for an exam by snapshotting current active students.
   * Replaces any existing roster for idempotency.
   */
  async generateRoster(schoolId: string, examId: string) {
    // Verify exam exists
    const exam = await examRepository.findByIdAndSchool(examId, schoolId);
    if (!exam) throw new NotFoundError("Exam", examId);

    if (exam.status === "LOCKED") {
      throw new ValidationError("Cannot regenerate roster for a locked exam");
    }

    // Get current active students
    const students = await studentRepository.findActiveBySchool(schoolId);
    if (students.length === 0) {
      throw new ValidationError("No active students found to create roster");
    }

    // Clear existing roster and create fresh one
    await rosterRepository.deleteByExamAndSchool(examId, schoolId);

    const rosterEntries = students.map((student) => ({
      schoolId,
      examId,
      studentId: student.id,
      rollNumberSnapshot: student.rollNumber,
      studentNameSnapshot: student.fullName,
    }));

    await rosterRepository.createMany(rosterEntries);

    return rosterRepository.findByExamAndSchool(examId, schoolId);
  }

  /**
   * Get the existing roster for an exam.
   */
  async getRoster(schoolId: string, examId: string) {
    const exam = await examRepository.findByIdAndSchool(examId, schoolId);
    if (!exam) throw new NotFoundError("Exam", examId);

    return rosterRepository.findByExamAndSchool(examId, schoolId);
  }
}

export const rosterService = new RosterService();
