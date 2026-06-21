import { AppError } from "./base.error";

export class ImportError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 422, "IMPORT_ERROR", details);
  }
}
