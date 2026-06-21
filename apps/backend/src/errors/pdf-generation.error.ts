import { AppError } from "./base.error";

export class PDFGenerationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 500, "PDF_GENERATION_ERROR", details);
  }
}
