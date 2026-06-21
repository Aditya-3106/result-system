import { uploadRepository } from "./upload.repository";
import { excelService } from "../../services/excel.service";
import { validationService } from "../../services/validation.service";
import { rosterRepository } from "../roster/roster.repository";
import { examRepository } from "../exams/exam.repository";
import { storageProvider } from "../../storage/local-storage.provider";
import { APP_CONSTANTS } from "../../config/constants";
import { NotFoundError, ValidationError } from "../../errors";

export class UploadService {
  /**
   * Process an uploaded marksheet file:
   * 1. Store the file
   * 2. Parse the Excel data
   * 3. Validate against roster and subjects
   * 4. Store validation results
   */
  async processUpload(
    schoolId: string,
    examId: string,
    userId: string,
    file: Express.Multer.File
  ) {
    // Verify exam exists
    const exam = await examRepository.findByIdAndSchool(examId, schoolId);
    if (!exam) throw new NotFoundError("Exam", examId);

    // Store file
    const storedPath = await storageProvider.save(
      APP_CONSTANTS.STORAGE_CATEGORIES.UPLOADS,
      `${schoolId}/${examId}`,
      file.originalname,
      file.buffer
    );

    // Create upload job
    const job = await uploadRepository.create({
      schoolId,
      examId,
      uploadedByUserId: userId,
      originalFileName: file.originalname,
      storedFilePath: storedPath,
    });

    // Update status to validating
    await uploadRepository.updateStatus(job.id, { status: "VALIDATING" });

    try {
      // Parse Excel
      const parsedData = excelService.parseUploadedSheet(file.buffer);

      // Get roster and subjects for validation
      const roster = await rosterRepository.findByExamAndSchool(examId, schoolId);
      const examSubjects = await examRepository.getExamSubjects(examId, schoolId);

      // Validate
      const validationResult = validationService.validate(
        parsedData,
        roster,
        examSubjects.map((es) => es.subject)
      );

      // Store errors
      if (validationResult.errors.length > 0) {
        await uploadRepository.createRowErrors(
          validationResult.errors.map((err) => ({
            uploadJobId: job.id,
            rowNumber: err.rowNumber,
            columnName: err.columnName ?? undefined,
            message: err.message,
            severity: err.severity,
          }))
        );
      }

      // Update job status
      const status = validationResult.isValid ? "VALIDATED" : "FAILED";
      await uploadRepository.updateStatus(job.id, {
        status,
        totalRows: validationResult.totalRows,
        validRows: validationResult.validRows,
        invalidRows: validationResult.invalidRows,
      });

      return this.getUploadJob(schoolId, job.id);
    } catch (err) {
      await uploadRepository.updateStatus(job.id, { status: "FAILED" });
      throw err;
    }
  }

  async getUploadJob(schoolId: string, jobId: string) {
    const job = await uploadRepository.findByIdAndSchool(jobId, schoolId);
    if (!job) throw new NotFoundError("UploadJob", jobId);
    return job;
  }
}

export const uploadService = new UploadService();
