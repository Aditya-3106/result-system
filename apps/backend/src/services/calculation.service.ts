import { APP_CONSTANTS } from "../config/constants";

export interface SubjectResult {
  subjectId: string;
  subjectName: string;
  maxMarks: number;
  passMarks: number;
  obtainedMarks: number;
  isPassed: boolean;
}

export interface CalculatedResult {
  rollNumber: string;
  studentName: string;
  subjectResults: SubjectResult[];
  totalObtained: number;
  maxTotal: number;
  percentage: number;
  grade: string;
  gradeRemarks: string | null;
  resultStatus: "PASS" | "FAIL";
}

interface SubjectInfo {
  id: string;
  name: string;
  maxMarks: number;
  passMarks: number;
}

interface GradeRuleInfo {
  gradeName: string;
  minMarks: number;
  maxMarks: number;
  remarks: string | null;
}

interface ValidatedRow {
  rollNumber: string;
  studentName: string;
  marks: Record<string, number>;
}

export class CalculationService {
  /**
   * Calculate results for all validated rows.
   * Pure computation — no database access.
   */
  calculate(
    validatedRows: ValidatedRow[],
    subjects: SubjectInfo[],
    gradeRules: GradeRuleInfo[]
  ): CalculatedResult[] {
    // Sort grade rules by minMarks ascending for deterministic lookup
    const sortedRules = [...gradeRules].sort((a, b) => a.minMarks - b.minMarks);

    return validatedRows.map((row) => {
      const subjectResults: SubjectResult[] = subjects.map((subject) => {
        const obtainedMarks = row.marks[subject.name] ?? 0;
        return {
          subjectId: subject.id,
          subjectName: subject.name,
          maxMarks: subject.maxMarks,
          passMarks: subject.passMarks,
          obtainedMarks,
          isPassed: obtainedMarks >= subject.passMarks,
        };
      });

      const totalObtained = subjectResults.reduce(
        (sum, sr) => sum + sr.obtainedMarks,
        0
      );
      const maxTotal = subjectResults.reduce(
        (sum, sr) => sum + sr.maxMarks,
        0
      );
      const percentage =
        maxTotal > 0
          ? Math.round((totalObtained / maxTotal) * 100 * 100) / 100
          : 0;

      const { grade, remarks: gradeRemarks } = this.lookupGrade(
        percentage,
        sortedRules
      );

      // FAIL if any subject is failed
      const allPassed = subjectResults.every((sr) => sr.isPassed);
      const resultStatus: "PASS" | "FAIL" = allPassed ? "PASS" : "FAIL";

      return {
        rollNumber: row.rollNumber,
        studentName: row.studentName,
        subjectResults,
        totalObtained,
        maxTotal,
        percentage,
        grade,
        gradeRemarks,
        resultStatus,
      };
    });
  }

  private lookupGrade(
    percentage: number,
    rules: GradeRuleInfo[]
  ): { grade: string; remarks: string | null } {
    for (const rule of rules) {
      if (percentage >= rule.minMarks && percentage <= rule.maxMarks) {
        return { grade: rule.gradeName, remarks: rule.remarks };
      }
    }
    return {
      grade: APP_CONSTANTS.DEFAULT_GRADE,
      remarks: APP_CONSTANTS.DEFAULT_GRADE_REMARKS,
    };
  }
}

export const calculationService = new CalculationService();
