import { APP_CONSTANTS } from "../config/constants";
import type { ParsedSheetData } from "./excel.service";

export interface RowError {
  rowNumber: number;
  columnName: string | null;
  message: string;
  severity: "ERROR" | "WARNING";
}

export interface ValidatedRow {
  rollNumber: string;
  studentName: string;
  marks: Record<string, number>; // subjectName → obtainedMarks
}

export interface ValidationResult {
  isValid: boolean;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  errors: RowError[];
  validatedData: ValidatedRow[];
}

interface RosterEntry {
  rollNumberSnapshot: string;
  studentNameSnapshot: string;
}

interface SubjectInfo {
  name: string;
  maxMarks: number;
}

export class ValidationService {
  /**
   * Two-pass validation of uploaded marksheet data.
   * Pass 1: Structural (fail-fast on missing headers).
   * Pass 2: Row-level (accumulate all errors).
   */
  validate(
    parsedData: ParsedSheetData,
    roster: RosterEntry[],
    subjects: SubjectInfo[]
  ): ValidationResult {
    const errors: RowError[] = [];
    const validatedRows: ValidatedRow[] = [];

    // ── Pass 1: Structural Validation ─────────────────────

    const headers = parsedData.headers;

    // Check required columns
    if (!headers.includes(APP_CONSTANTS.ROLL_NUMBER_COLUMN)) {
      errors.push({
        rowNumber: 0,
        columnName: null,
        message: `Missing required column: '${APP_CONSTANTS.ROLL_NUMBER_COLUMN}'`,
        severity: "ERROR",
      });
    }

    if (!headers.includes(APP_CONSTANTS.STUDENT_NAME_COLUMN)) {
      errors.push({
        rowNumber: 0,
        columnName: null,
        message: `Missing required column: '${APP_CONSTANTS.STUDENT_NAME_COLUMN}'`,
        severity: "ERROR",
      });
    }

    // Build subject column map
    const subjectColumnMap = new Map<string, SubjectInfo>();
    for (const subject of subjects) {
      const expectedHeader = `${subject.name} (${subject.maxMarks})`;
      if (!headers.includes(expectedHeader)) {
        errors.push({
          rowNumber: 0,
          columnName: expectedHeader,
          message: `Missing subject column: '${expectedHeader}'`,
          severity: "ERROR",
        });
      } else {
        subjectColumnMap.set(expectedHeader, subject);
      }
    }

    // If structural errors found, fail fast
    if (errors.length > 0) {
      return {
        isValid: false,
        totalRows: parsedData.rows.length,
        validRows: 0,
        invalidRows: parsedData.rows.length,
        errors,
        validatedData: [],
      };
    }

    // ── Pass 2: Row-level Validation ──────────────────────

    // Build roster lookup
    const rosterMap = new Map<string, string>();
    for (const entry of roster) {
      rosterMap.set(entry.rollNumberSnapshot, entry.studentNameSnapshot);
    }

    const seenRollNumbers = new Set<string>();

    for (let i = 0; i < parsedData.rows.length; i++) {
      const row = parsedData.rows[i]!;
      const rowNumber = i + 2; // 1-indexed + header row
      let rowValid = true;

      const rollNumber = String(row[APP_CONSTANTS.ROLL_NUMBER_COLUMN] ?? "").trim();
      const studentName = String(row[APP_CONSTANTS.STUDENT_NAME_COLUMN] ?? "").trim();

      // Check roll number exists
      if (!rollNumber) {
        errors.push({ rowNumber, columnName: APP_CONSTANTS.ROLL_NUMBER_COLUMN, message: "Roll number is empty", severity: "ERROR" });
        rowValid = false;
        continue;
      }

      // Check for duplicates
      if (seenRollNumbers.has(rollNumber)) {
        errors.push({ rowNumber, columnName: APP_CONSTANTS.ROLL_NUMBER_COLUMN, message: `Duplicate roll number: '${rollNumber}'`, severity: "ERROR" });
        rowValid = false;
        continue;
      }
      seenRollNumbers.add(rollNumber);

      // Check roll number in roster
      if (!rosterMap.has(rollNumber)) {
        errors.push({ rowNumber, columnName: APP_CONSTANTS.ROLL_NUMBER_COLUMN, message: `Roll number '${rollNumber}' not found in exam roster`, severity: "ERROR" });
        rowValid = false;
        continue;
      }

      // Warn if student name mismatch
      const expectedName = rosterMap.get(rollNumber)!;
      if (studentName && studentName.toLowerCase() !== expectedName.toLowerCase()) {
        errors.push({ rowNumber, columnName: APP_CONSTANTS.STUDENT_NAME_COLUMN, message: `Student name mismatch: expected '${expectedName}', got '${studentName}'`, severity: "WARNING" });
      }

      // Validate marks
      const marks: Record<string, number> = {};

      for (const [columnName, subject] of subjectColumnMap) {
        const rawValue = row[columnName];

        if (rawValue === null || rawValue === undefined || rawValue === "") {
          errors.push({ rowNumber, columnName, message: `Marks missing for '${subject.name}'`, severity: "ERROR" });
          rowValid = false;
          continue;
        }

        const numValue = Number(rawValue);

        if (isNaN(numValue)) {
          errors.push({ rowNumber, columnName, message: `Invalid marks '${rawValue}' for '${subject.name}' — must be a number`, severity: "ERROR" });
          rowValid = false;
          continue;
        }

        if (numValue < 0) {
          errors.push({ rowNumber, columnName, message: `Negative marks (${numValue}) for '${subject.name}'`, severity: "ERROR" });
          rowValid = false;
          continue;
        }

        if (numValue > subject.maxMarks) {
          errors.push({ rowNumber, columnName, message: `Marks (${numValue}) exceed maximum (${subject.maxMarks}) for '${subject.name}'`, severity: "ERROR" });
          rowValid = false;
          continue;
        }

        marks[subject.name] = numValue;
      }

      if (rowValid) {
        validatedRows.push({ rollNumber, studentName: expectedName, marks });
      }
    }

    // Check for missing students in roster
    for (const [rollNumber, name] of rosterMap) {
      if (!seenRollNumbers.has(rollNumber)) {
        errors.push({
          rowNumber: 0,
          columnName: null,
          message: `Student '${name}' (Roll: ${rollNumber}) is in the roster but missing from the uploaded sheet`,
          severity: "WARNING",
        });
      }
    }

    const invalidRows = parsedData.rows.length - validatedRows.length;
    const hasErrors = errors.some((e) => e.severity === "ERROR");

    return {
      isValid: !hasErrors,
      totalRows: parsedData.rows.length,
      validRows: validatedRows.length,
      invalidRows,
      errors,
      validatedData: validatedRows,
    };
  }
}

export const validationService = new ValidationService();
