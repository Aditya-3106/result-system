import { AppError } from "./base.error";

export class CalculationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 500, "CALCULATION_ERROR", details);
  }
}
