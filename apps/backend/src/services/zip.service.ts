import archiver from "archiver";
import { pdfRepository } from "../modules/pdf/pdf.repository";
import { pdfService } from "../modules/pdf/pdf.service";
import { resultRepository } from "../modules/results/result.repository";
import { storageProvider } from "../storage/local-storage.provider";
import { NotFoundError, PDFGenerationError } from "../errors";

export class ZipService {
  /**
   * Create a ZIP archive containing all result PDFs for an exam.
   * Generates any missing PDFs on-the-fly.
   */
  async createExamResultsZip(
    schoolId: string,
    examId: string
  ): Promise<Buffer> {
    // Get all results for the exam
    const results = await resultRepository.findAllByExamAndSchool(
      examId,
      schoolId
    );

    if (results.length === 0) {
      throw new NotFoundError("Results for exam");
    }

    // Ensure all PDFs exist
    for (const result of results) {
      const existing = await pdfRepository.findByResultAndSchool(
        result.id,
        schoolId
      );
      if (!existing) {
        await pdfService.generateForResult(schoolId, result.id);
      }
    }

    // Get all PDF records
    const pdfs = await pdfRepository.findByExamAndSchool(examId, schoolId);

    // Create ZIP
    return new Promise<Buffer>((resolve, reject) => {
      const archive = archiver("zip", { zlib: { level: 9 } });
      const chunks: Buffer[] = [];

      archive.on("data", (chunk: Buffer) => chunks.push(chunk));
      archive.on("end", () => resolve(Buffer.concat(chunks)));
      archive.on("error", (err) =>
        reject(new PDFGenerationError(`ZIP creation failed: ${err.message}`))
      );

      // Add each PDF to the archive
      for (const pdf of pdfs) {
        const fullPath = storageProvider.getFullPath(pdf.filePath);
        archive.file(fullPath, { name: pdf.fileName });
      }

      archive.finalize();
    });
  }
}

export const zipService = new ZipService();
