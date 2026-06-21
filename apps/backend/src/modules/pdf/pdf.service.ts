import Handlebars from "handlebars";
import { pdfRenderer } from "./pdf.renderer";
import { pdfRepository } from "./pdf.repository";
import { resultRepository } from "../results/result.repository";
import { templateRepository } from "../templates/template.repository";
import { storageProvider } from "../../storage/local-storage.provider";
import { APP_CONSTANTS } from "../../config/constants";
import { NotFoundError, PDFGenerationError } from "../../errors";
import type { ResultSnapshot, TemplateConfig } from "@school-result/types";

/**
 * Build sample snapshot data for template preview.
 */
function buildSampleData(): ResultSnapshot {
  return {
    version: 1,
    generatedAt: new Date().toISOString(),
    school: {
      id: "sample-school",
      name: "Springfield International Academy",
      code: "SIA",
      address: "123 Education Lane, Springfield",
      logoUrl: null,
    },
    exam: {
      id: "sample-exam",
      examName: "Annual Examination 2025",
      className: "Class X",
      divisionName: "A",
      academicYear: "2024-2025",
    },
    student: {
      id: "sample-student",
      rollNumber: "001",
      fullName: "Aditya Jadhav",
    },
    subjects: [
      { subjectId: "1", subjectName: "Mathematics", maxMarks: 100, passMarks: 33, obtainedMarks: 89, isPassed: true },
      { subjectId: "2", subjectName: "Science", maxMarks: 100, passMarks: 33, obtainedMarks: 76, isPassed: true },
      { subjectId: "3", subjectName: "English", maxMarks: 100, passMarks: 33, obtainedMarks: 92, isPassed: true },
      { subjectId: "4", subjectName: "Hindi", maxMarks: 100, passMarks: 33, obtainedMarks: 68, isPassed: true },
      { subjectId: "5", subjectName: "Social Studies", maxMarks: 100, passMarks: 33, obtainedMarks: 81, isPassed: true },
    ],
    summary: {
      totalObtained: 406,
      maxTotal: 500,
      percentage: 81.2,
      grade: "A",
      gradeRemarks: "Excellent",
      resultStatus: "PASS",
    },
    templateVersionRef: null,
  };
}

export class PdfService {
  /**
   * Generate PDF for a single result using the school's default template.
   */
  async generateForResult(schoolId: string, resultId: string) {
    const result = await resultRepository.findByIdAndSchool(resultId, schoolId);
    if (!result) throw new NotFoundError("Result", resultId);

    const template = await templateRepository.findDefaultBySchool(schoolId);
    if (!template) {
      throw new PDFGenerationError("No default template found. Please create a result template first.");
    }

    const snapshot = result.resultSnapshotJson as unknown as ResultSnapshot;
    const config = (template.configJson as unknown as TemplateConfig) ?? {};

    // Render HTML with Handlebars
    const renderedHtml = this.renderTemplate(template.htmlContent, snapshot, config);
    const css = template.cssContent || "";

    // Generate PDF
    const pdfBuffer = await pdfRenderer.renderPdf(renderedHtml, css, config);

    // Save PDF
    const fileName = `${snapshot.student.rollNumber}_${snapshot.student.fullName.replace(/\s+/g, "_")}.pdf`;
    const storedPath = await storageProvider.save(
      APP_CONSTANTS.STORAGE_CATEGORIES.PDFS,
      `${schoolId}/${snapshot.exam.id}`,
      fileName,
      pdfBuffer
    );

    // Create record
    const pdfRecord = await pdfRepository.create({
      schoolId,
      resultId,
      templateId: template.id,
      filePath: storedPath,
      fileName,
    });

    return pdfRecord;
  }

  /**
   * Get existing PDF or generate new one.
   */
  async getOrGeneratePdf(schoolId: string, resultId: string) {
    // Check for existing
    let pdfRecord = await pdfRepository.findByResultAndSchool(resultId, schoolId);

    if (!pdfRecord) {
      pdfRecord = await this.generateForResult(schoolId, resultId);
    }

    const buffer = await storageProvider.read(pdfRecord.filePath);
    return { buffer, fileName: pdfRecord.fileName };
  }

  /**
   * Preview a template with sample or real data — returns raw PDF buffer.
   */
  async previewTemplate(
    schoolId: string,
    templateId: string,
    resultId?: string
  ): Promise<Buffer> {
    const template = await templateRepository.findByIdAndSchool(templateId, schoolId);
    if (!template) throw new NotFoundError("ResultTemplate", templateId);

    let snapshot: ResultSnapshot;

    if (resultId) {
      const result = await resultRepository.findByIdAndSchool(resultId, schoolId);
      if (!result) throw new NotFoundError("Result", resultId);
      snapshot = result.resultSnapshotJson as unknown as ResultSnapshot;
    } else {
      snapshot = buildSampleData();
    }

    const config = (template.configJson as unknown as TemplateConfig) ?? {};
    const renderedHtml = this.renderTemplate(template.htmlContent, snapshot, config);
    const css = template.cssContent || "";

    return pdfRenderer.renderPdf(renderedHtml, css, config);
  }

  /**
   * Render Handlebars template with snapshot data and config.
   */
  private renderTemplate(
    htmlTemplate: string,
    snapshot: ResultSnapshot,
    config: Partial<TemplateConfig>
  ): string {
    // Register helpers
    Handlebars.registerHelper("eq", (a, b) => a === b);
    Handlebars.registerHelper("ifCond", function (this: any, v1, v2, options) {
      return v1 === v2 ? options.fn(this) : options.inverse(this);
    });

    const template = Handlebars.compile(htmlTemplate);

    return template({
      // School
      schoolName: snapshot.school.name,
      schoolCode: snapshot.school.code,
      schoolAddress: snapshot.school.address,
      schoolLogo: snapshot.school.logoUrl,

      // Exam
      examName: snapshot.exam.examName,
      className: snapshot.exam.className,
      divisionName: snapshot.exam.divisionName,
      academicYear: snapshot.exam.academicYear,

      // Student
      studentName: snapshot.student.fullName,
      rollNumber: snapshot.student.rollNumber,

      // Subjects
      subjects: snapshot.subjects,

      // Summary
      totalObtained: snapshot.summary.totalObtained,
      maxTotal: snapshot.summary.maxTotal,
      percentage: snapshot.summary.percentage,
      grade: snapshot.summary.grade,
      gradeRemarks: snapshot.summary.gradeRemarks,
      resultStatus: snapshot.summary.resultStatus,

      // Config
      ...config,
      generatedAt: snapshot.generatedAt,
    });
  }
}

export const pdfService = new PdfService();
