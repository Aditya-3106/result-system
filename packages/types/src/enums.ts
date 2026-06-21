// ─── User & Auth ────────────────────────────────────────

export enum UserRole {
  SCHOOL_ADMIN = "SCHOOL_ADMIN",
  TEACHER = "TEACHER",
}

// ─── Student ────────────────────────────────────────────

export enum StudentStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
}

// ─── Exam ───────────────────────────────────────────────

export enum ExamStatus {
  DRAFT = "DRAFT",
  READY = "READY",
  LOCKED = "LOCKED",
}

// ─── Upload ─────────────────────────────────────────────

export enum UploadStatus {
  UPLOADED = "UPLOADED",
  VALIDATING = "VALIDATING",
  VALIDATED = "VALIDATED",
  FAILED = "FAILED",
  PROCESSED = "PROCESSED",
}

export enum ErrorSeverity {
  ERROR = "ERROR",
  WARNING = "WARNING",
}

// ─── Result ─────────────────────────────────────────────

export enum ResultStatus {
  PASS = "PASS",
  FAIL = "FAIL",
}

// ─── Job ────────────────────────────────────────────────

export enum JobStatus {
  PENDING = "PENDING",
  RUNNING = "RUNNING",
  SUCCESS = "SUCCESS",
  FAILED = "FAILED",
}

// ─── Audit Actions ──────────────────────────────────────

export enum AuditAction {
  USER_REGISTERED = "USER_REGISTERED",
  USER_LOGGED_IN = "USER_LOGGED_IN",
  TEACHER_CREATED = "TEACHER_CREATED",
  STUDENT_CREATED = "STUDENT_CREATED",
  STUDENT_IMPORTED = "STUDENT_IMPORTED",
  STUDENT_UPDATED = "STUDENT_UPDATED",
  STUDENT_DELETED = "STUDENT_DELETED",
  SUBJECT_CREATED = "SUBJECT_CREATED",
  SUBJECT_UPDATED = "SUBJECT_UPDATED",
  SUBJECT_DELETED = "SUBJECT_DELETED",
  EXAM_CREATED = "EXAM_CREATED",
  EXAM_UPDATED = "EXAM_UPDATED",
  ROSTER_GENERATED = "ROSTER_GENERATED",
  TEMPLATE_CREATED = "TEMPLATE_CREATED",
  TEMPLATE_UPDATED = "TEMPLATE_UPDATED",
  TEMPLATE_PREVIEWED = "TEMPLATE_PREVIEWED",
  GRADE_RULE_CREATED = "GRADE_RULE_CREATED",
  GRADE_RULE_UPDATED = "GRADE_RULE_UPDATED",
  GRADE_RULE_DELETED = "GRADE_RULE_DELETED",
  SHEET_UPLOADED = "SHEET_UPLOADED",
  SHEET_VALIDATED = "SHEET_VALIDATED",
  RESULTS_GENERATED = "RESULTS_GENERATED",
  PDF_GENERATED = "PDF_GENERATED",
  PDF_DOWNLOADED = "PDF_DOWNLOADED",
  ZIP_DOWNLOADED = "ZIP_DOWNLOADED",
}

// ─── Template Config ────────────────────────────────────

export type BorderStyle = "solid" | "double" | "none";
export type HeaderAlignment = "left" | "center" | "right";
export type TableStyle = "bordered" | "striped" | "minimal";
export type PageSize = "A4" | "Letter";
