import { AppError } from "./base.error";

export class NotFoundError extends AppError {
  constructor(entity: string, id?: string) {
    const message = id
      ? `${entity} with id '${id}' not found`
      : `${entity} not found`;
    super(message, 404, "NOT_FOUND_ERROR");
  }
}
