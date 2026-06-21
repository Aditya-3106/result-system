import { AppError } from "./base.error";

export class TenantIsolationError extends AppError {
  constructor(message = "Access denied: resource belongs to another school") {
    super(message, 403, "TENANT_ISOLATION_ERROR");
  }
}
