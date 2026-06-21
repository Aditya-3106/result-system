import multer from "multer";
import path from "path";
import { config } from "../config";
import { APP_CONSTANTS } from "../config/constants";
import { ValidationError } from "../errors";

const storage = multer.memoryStorage();

/**
 * Multer middleware for Excel file uploads.
 * Validates file extension and size.
 */
export const uploadExcel: import('express').RequestHandler = multer({
  storage,
  limits: {
    fileSize: config.MAX_FILE_SIZE_MB * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!APP_CONSTANTS.ALLOWED_UPLOAD_EXTENSIONS.includes(ext as any)) {
      return cb(
        new ValidationError(
          `Invalid file type '${ext}'. Allowed: ${APP_CONSTANTS.ALLOWED_UPLOAD_EXTENSIONS.join(", ")}`
        )
      );
    }
    cb(null, true);
  },
}).single("file");
