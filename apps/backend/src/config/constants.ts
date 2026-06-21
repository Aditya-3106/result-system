export const APP_CONSTANTS = {
  // Pagination
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,

  // Excel
  EXCEL_SHEET_NAME: "Marksheet",
  ROLL_NUMBER_COLUMN: "Roll Number",
  STUDENT_NAME_COLUMN: "Student Name",

  // File extensions
  ALLOWED_UPLOAD_EXTENSIONS: [".xlsx", ".xls"],

  // Storage categories
  STORAGE_CATEGORIES: {
    UPLOADS: "uploads",
    TEMPLATES: "templates",
    PDFS: "pdfs",
    ZIPS: "zips",
  } as const,

  // Job types
  JOB_TYPES: {
    RESULT_GENERATION: "RESULT_GENERATION",
    PDF_GENERATION: "PDF_GENERATION",
  } as const,

  // Default grade (when no rule matches)
  DEFAULT_GRADE: "N/A",
  DEFAULT_GRADE_REMARKS: null,
} as const;
