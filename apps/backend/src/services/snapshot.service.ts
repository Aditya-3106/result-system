import type { ResultSnapshot } from "@school-result/types";
import type { CalculatedResult } from "./calculation.service";

interface SchoolInfo {
  id: string;
  name: string;
  code: string;
  address: string | null;
  logoUrl: string | null;
}

interface ExamInfo {
  id: string;
  examName: string;
  className: string;
  divisionName: string | null;
  academicYear: string | null;
}

interface StudentMapping {
  rollNumber: string;
  studentId: string;
}

export class SnapshotService {
  /**
   * Build immutable result snapshot JSONs from calculated results.
   * Once stored, these snapshots MUST NOT be modified.
   */
  buildSnapshots(
    calculatedResults: CalculatedResult[],
    school: SchoolInfo,
    exam: ExamInfo,
    studentMap: Map<string, StudentMapping & { fullName: string }>,
    templateVersion: number | null
  ): Array<{ studentId: string; snapshot: ResultSnapshot; calculated: CalculatedResult }> {
    const generatedAt = new Date().toISOString();

    return calculatedResults.map((result) => {
      const studentInfo = studentMap.get(result.rollNumber);
      if (!studentInfo) {
        throw new Error(
          `Student mapping not found for roll number: ${result.rollNumber}`
        );
      }

      const snapshot: ResultSnapshot = {
        version: 1,
        generatedAt,

        school: {
          id: school.id,
          name: school.name,
          code: school.code,
          address: school.address,
          logoUrl: school.logoUrl,
        },

        exam: {
          id: exam.id,
          examName: exam.examName,
          className: exam.className,
          divisionName: exam.divisionName,
          academicYear: exam.academicYear,
        },

        student: {
          id: studentInfo.studentId,
          rollNumber: result.rollNumber,
          fullName: result.studentName,
        },

        subjects: result.subjectResults.map((sr) => ({
          subjectId: sr.subjectId,
          subjectName: sr.subjectName,
          maxMarks: sr.maxMarks,
          passMarks: sr.passMarks,
          obtainedMarks: sr.obtainedMarks,
          isPassed: sr.isPassed,
        })),

        summary: {
          totalObtained: result.totalObtained,
          maxTotal: result.maxTotal,
          percentage: result.percentage,
          grade: result.grade,
          gradeRemarks: result.gradeRemarks,
          resultStatus: result.resultStatus,
        },

        templateVersionRef: templateVersion,
      };

      return { studentId: studentInfo.studentId, snapshot, calculated: result };
    });
  }
}

export const snapshotService = new SnapshotService();
