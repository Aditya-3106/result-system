import type {
  BorderStyle,
  HeaderAlignment,
  TableStyle,
  PageSize,
} from "../enums";

// ─── Auth DTOs ──────────────────────────────────────────

export interface RegisterRequest {
  schoolName: string;
  schoolCode: string;
  schoolAddress?: string;
  userName: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export interface UserProfile {
  id: string;
  schoolId: string;
  name: string;
  email: string;
  role: string;
  school: {
    id: string;
    name: string;
    code: string;
  };
}

// ─── Teacher DTOs ───────────────────────────────────────

export interface CreateTeacherRequest {
  name: string;
  email: string;
  password: string;
}

// ─── Student DTOs ───────────────────────────────────────

export interface CreateStudentRequest {
  rollNumber: string;
  fullName: string;
}

export interface UpdateStudentRequest {
  rollNumber?: string;
  fullName?: string;
  status?: string;
}

export interface ImportStudentsRequest {
  students: CreateStudentRequest[];
}

export interface StudentResponse {
  id: string;
  schoolId: string;
  rollNumber: string;
  fullName: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Subject DTOs ───────────────────────────────────────

export interface CreateSubjectRequest {
  name: string;
  code?: string;
  maxMarks: number;
  passMarks: number;
  displayOrder?: number;
}

export interface UpdateSubjectRequest {
  name?: string;
  code?: string;
  maxMarks?: number;
  passMarks?: number;
  displayOrder?: number;
}

export interface SubjectResponse {
  id: string;
  schoolId: string;
  name: string;
  code: string | null;
  maxMarks: number;
  passMarks: number;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

// ─── Exam DTOs ──────────────────────────────────────────

export interface CreateExamRequest {
  examName: string;
  className: string;
  divisionName?: string;
  academicYear?: string;
  subjectIds: string[];
}

export interface UpdateExamRequest {
  examName?: string;
  className?: string;
  divisionName?: string;
  academicYear?: string;
  status?: string;
}

export interface ExamResponse {
  id: string;
  schoolId: string;
  examName: string;
  className: string;
  divisionName: string | null;
  academicYear: string | null;
  status: string;
  createdByUserId: string;
  subjectCount: number;
  rosterCount: number;
  createdAt: string;
  updatedAt: string;
}

// ─── Grade Rule DTOs ────────────────────────────────────

export interface CreateGradeRuleRequest {
  gradeName: string;
  minMarks: number;
  maxMarks: number;
  remarks?: string;
}

export interface UpdateGradeRuleRequest {
  gradeName?: string;
  minMarks?: number;
  maxMarks?: number;
  remarks?: string;
}

export interface GradeRuleResponse {
  id: string;
  schoolId: string;
  gradeName: string;
  minMarks: number;
  maxMarks: number;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Template DTOs ──────────────────────────────────────

export interface TemplateConfig {
  primaryColor: string;
  secondaryColor: string;
  borderStyle: BorderStyle;
  showLogo: boolean;
  showWatermark: boolean;
  watermarkText: string;
  headerAlignment: HeaderAlignment;
  tableStyle: TableStyle;
  fontScale: number;
  showRemarks: boolean;
  showRank: boolean;
  signatureLabels: string[];
  pageSize: PageSize;
}

export interface CreateTemplateRequest {
  templateName: string;
  htmlContent: string;
  cssContent?: string;
  configJson?: TemplateConfig;
  isDefault?: boolean;
}

export interface UpdateTemplateRequest {
  htmlContent?: string;
  cssContent?: string;
  configJson?: TemplateConfig;
  isDefault?: boolean;
}

export interface TemplateResponse {
  id: string;
  schoolId: string;
  templateName: string;
  templateVersion: number;
  htmlContent: string;
  cssContent: string | null;
  configJson: TemplateConfig | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PreviewTemplateRequest {
  resultId?: string;
  sampleData?: boolean;
}

// ─── Upload DTOs ────────────────────────────────────────

export interface UploadJobResponse {
  id: string;
  schoolId: string;
  examId: string;
  originalFileName: string;
  status: string;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  errors: RowErrorResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface RowErrorResponse {
  id: string;
  rowNumber: number;
  columnName: string | null;
  message: string;
  severity: string;
}

// ─── Result DTOs ────────────────────────────────────────

export interface ResultResponse {
  id: string;
  schoolId: string;
  examId: string;
  studentId: string;
  totalMarks: number;
  maxTotalMarks: number;
  percentage: number;
  grade: string;
  resultStatus: string;
  resultSnapshotJson: ResultSnapshot;
  createdAt: string;
  updatedAt: string;
  subjects: ResultSubjectResponse[];
}

export interface ResultSubjectResponse {
  id: string;
  subjectId: string;
  subjectName: string;
  maxMarks: number;
  passMarks: number;
  obtainedMarks: number;
  isPassed: boolean;
}

// ─── Immutable Snapshot ─────────────────────────────────

export interface ResultSnapshot {
  version: 1;
  generatedAt: string;

  school: {
    id: string;
    name: string;
    code: string;
    address: string | null;
    logoUrl: string | null;
  };

  exam: {
    id: string;
    examName: string;
    className: string;
    divisionName: string | null;
    academicYear: string | null;
  };

  student: {
    id: string;
    rollNumber: string;
    fullName: string;
  };

  subjects: Array<{
    subjectId: string;
    subjectName: string;
    maxMarks: number;
    passMarks: number;
    obtainedMarks: number;
    isPassed: boolean;
  }>;

  summary: {
    totalObtained: number;
    maxTotal: number;
    percentage: number;
    grade: string;
    gradeRemarks: string | null;
    resultStatus: "PASS" | "FAIL";
  };

  templateVersionRef: number | null;
}

// ─── Audit DTOs ─────────────────────────────────────────

export interface AuditLogResponse {
  id: string;
  schoolId: string;
  userId: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadataJson: Record<string, unknown> | null;
  createdAt: string;
}

// ─── Job DTOs ───────────────────────────────────────────

export interface JobStatusResponse {
  id: string;
  status: string;
  jobType: string;
  startedAt: string | null;
  finishedAt: string | null;
  errorMessage: string | null;
  metadataJson: Record<string, unknown> | null;
}
