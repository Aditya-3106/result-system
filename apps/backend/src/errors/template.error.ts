import { AppError } from "./base.error";

export class TemplateError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 500, "TEMPLATE_ERROR", details);
  }
}
