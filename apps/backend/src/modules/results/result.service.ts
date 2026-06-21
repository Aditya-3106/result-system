import { prisma } from "@school-result/db";
import { resultRepository } from "./result.repository";
import { uploadRepository } from "../uploads/upload.repository";
import { examRepository } from "../exams/exam.repository";
import { rosterRepository } from "../roster/roster.repository";
import { gradeRepository } from "../grades/grade.repository";
import { excelService } from "../../services/excel.service";
import { validationService } from "../../services/validation.service";
import { calculationService } from "../../services/calculation.service";
import { snapshotService } from "../../services/snapshot.service";
import { storageProvider } from "../../storage/local-storage.provider";
import type { PaginationOptions } from "../../utils/pagination";
import { NotFoundError, ValidationError, CalculationError } from "../../errors";

export class ResultService {
  async listByExam(schoolId: string, examId: string, options: PaginationOptions) {
    return resultRepository.findByExamAndSchool(examId, schoolId, options);
  }

  async getById(schoolId: string, id: string) {
    const result = await resultRepository.findByIdAndSchool(id, schoolId);
    if (!result) throw new NotFoundError("Result", id);
    return result;
  }

  /**
   * Trigger result generation for an exam.
   * Creates a job entry and processes it synchronously for V1.
   * Future: hand off to background worker.
   */
  async triggerResultGeneration(schoolId: string, examId: string, userId: string) {
    // Verify exam
    const exam = await examRepository.findByIdAndSchool(examId, schoolId);
    if (!exam) throw new NotFoundError("Exam", examId);

    // Get the latest validated upload
    const uploadJob = await uploadRepository.findLatestValidatedByExam(examId, schoolId);
    if (!uploadJob) {
      throw new ValidationError(
        "No validated upload found. Please upload and validate a marksheet first."
      );
    }

    // Create generation job
    const job = await prisma.resultGenerationJob.create({
      data: {
        schoolId,
        examId,
        createdByUserId: userId,
        status: "RUNNING",
        startedAt: new Date(),
      },
    });

    try {
      // Re-parse the uploaded file
      const fileBuffer = await storageProvider.read(uploadJob.storedFilePath);
      const parsedData = excelService.parseUploadedSheet(fileBuffer);

      // Re-validate
      const roster = await rosterRepository.findByExamAndSchool(examId, schoolId);
      const examSubjects = await examRepository.getExamSubjects(examId, schoolId);
      const subjects = examSubjects.map((es) => es.subject);

      const validationResult = validationService.validate(parsedData, roster, subjects);
      if (!validationResult.isValid) {
        throw new CalculationError("Validation failed during result generation");
      }

      // Get grade rules
      const gradeRules = await gradeRepository.findBySchool(schoolId);

      // Calculate
      const calculatedResults = calculationService.calculate(
        validationResult.validatedData,
        subjects.map((s) => ({
          id: s.id,
          name: s.name,
          maxMarks: s.maxMarks,
          passMarks: s.passMarks,
        })),
        gradeRules
      );

      // Build student mapping from roster
      const studentMap = new Map(
        roster.map((r) => [
          r.rollNumberSnapshot,
          {
            rollNumber: r.rollNumberSnapshot,
            studentId: r.studentId,
            fullName: r.studentNameSnapshot,
          },
        ])
      );

      // Get school info
      const school = await prisma.school.findUnique({
        where: { id: schoolId },
      });
      if (!school) throw new NotFoundError("School");

      // Build snapshots
      const snapshots = snapshotService.buildSnapshots(
        calculatedResults,
        school,
        exam,
        studentMap,
        null
      );

      // Clear existing results for this exam
      await resultRepository.deleteByExamAndSchool(examId, schoolId);

      // Store results
      for (const { studentId, snapshot, calculated } of snapshots) {
        await resultRepository.createWithSubjects({
          schoolId,
          examId,
          studentId,
          uploadJobId: uploadJob.id,
          totalMarks: calculated.totalObtained,
          maxTotalMarks: calculated.maxTotal,
          percentage: calculated.percentage,
          grade: calculated.grade,
          resultStatus: calculated.resultStatus,
          resultSnapshotJson: snapshot,
          subjects: calculated.subjectResults.map((sr) => ({
            subjectId: sr.subjectId,
            subjectName: sr.subjectName,
            maxMarks: sr.maxMarks,
            passMarks: sr.passMarks,
            obtainedMarks: sr.obtainedMarks,
            isPassed: sr.isPassed,
          })),
        });
      }

      // Lock the exam
      await examRepository.update(examId, schoolId, { status: "LOCKED" });

      // Mark upload as processed
      await uploadRepository.updateStatus(uploadJob.id, { status: "PROCESSED" });

      // Update job status
      await prisma.resultGenerationJob.update({
        where: { id: job.id },
        data: {
          status: "SUCCESS",
          finishedAt: new Date(),
          metadataJson: {
            resultsGenerated: snapshots.length,
          },
        },
      });

      return { id: job.id, status: "SUCCESS", resultsGenerated: snapshots.length };
    } catch (err: any) {
      await prisma.resultGenerationJob.update({
        where: { id: job.id },
        data: {
          status: "FAILED",
          finishedAt: new Date(),
          errorMessage: err.message,
        },
      });
      throw err;
    }
  }
}

export const resultService = new ResultService();
