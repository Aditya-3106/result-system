import { AppError } from "./base.error";

export class StorageError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 500, "STORAGE_ERROR", details);
  }
}
