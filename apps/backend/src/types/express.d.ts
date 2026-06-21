import type { UserRole } from "@school-result/db";

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        schoolId: string;
        role: UserRole;
      };
    }
  }
}

export {};
