import * as XLSX from "xlsx";
import { rosterRepository } from "../modules/roster/roster.repository";
import { examRepository } from "../modules/exams/exam.repository";
import { NotFoundError, ValidationError } from "../errors";
import { APP_CONSTANTS } from "../config/constants";

export interface ParsedSheetData {
  headers: string[];
  rows: Record<string, string | number | null>[];
}

export class ExcelService {
  /**
   * Generate a prefilled Excel marksheet template for an exam.
   * Contains: Roll Number, Student Name, and one column per subject.
   */
  async generateTemplate(schoolId: string, examId: string): Promise<Buffer> {
    // Get roster
    const roster = await rosterRepository.findByExamAndSchool(examId, schoolId);
    if (roster.length === 0) {
      throw new ValidationError(
        "Roster not generated yet. Please generate the roster first."
      );
    }

    // Get exam subjects
    const examSubjects = await examRepository.getExamSubjects(examId, schoolId);
    if (examSubjects.length === 0) {
      throw new ValidationError("No subjects attached to this exam");
    }

    // Build headers
    const headers = [
      APP_CONSTANTS.ROLL_NUMBER_COLUMN,
      APP_CONSTANTS.STUDENT_NAME_COLUMN,
      ...examSubjects.map(
        (es) => `${es.subject.name} (${es.subject.maxMarks})`
      ),
    ];

    // Build rows
    const rows = roster.map((entry) => {
      const row: Record<string, string | number | null> = {
        [APP_CONSTANTS.ROLL_NUMBER_COLUMN]: entry.rollNumberSnapshot,
        [APP_CONSTANTS.STUDENT_NAME_COLUMN]: entry.studentNameSnapshot,
      };
      // Leave mark columns empty for teacher to fill
      examSubjects.forEach((es) => {
        row[`${es.subject.name} (${es.subject.maxMarks})`] = null;
      });
      return row;
    });

    // Create workbook
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows, { header: headers });

    // Set column widths
    const colWidths = headers.map((h) => ({ wch: Math.max(h.length + 2, 15) }));
    ws["!cols"] = colWidths;

    // Freeze the header row
    ws["!freeze"] = { xSplit: 0, ySplit: 1 };

    XLSX.utils.book_append_sheet(wb, ws, APP_CONSTANTS.EXCEL_SHEET_NAME);

    // Write to buffer
    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
    return Buffer.from(buffer);
  }

  /**
   * Parse an uploaded Excel file into structured data.
   */
  parseUploadedSheet(fileBuffer: Buffer): ParsedSheetData {
    const wb = XLSX.read(fileBuffer, { type: "buffer" });

    const sheetName = wb.SheetNames[0];
    if (!sheetName) {
      throw new ValidationError("Uploaded file contains no sheets");
    }

    const ws = wb.Sheets[sheetName]!;
    const jsonData = XLSX.utils.sheet_to_json<Record<string, any>>(ws, {
      defval: null,
    });

    if (jsonData.length === 0) {
      throw new ValidationError("Uploaded sheet is empty");
    }

    const headers = Object.keys(jsonData[0]!);

    return {
      headers,
      rows: jsonData,
    };
  }
}

export const excelService = new ExcelService();
