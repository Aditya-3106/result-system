import { z } from "zod";
import * as dotenv from "dotenv";
import path from "path";

// Load from root of monorepo
dotenv.config({ path: path.resolve(__dirname, "../../../../.env") });

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().default("24h"),
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  STORAGE_ROOT: z.string().default("./storage"),
  BCRYPT_SALT_ROUNDS: z.coerce.number().default(12),
  MAX_FILE_SIZE_MB: z.coerce.number().default(10),
  JOB_POLL_INTERVAL_MS: z.coerce.number().default(2000),
});

export type EnvConfig = z.infer<typeof envSchema>;

function loadConfig(): EnvConfig {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error("❌ Invalid environment variables:");
    console.error(result.error.flatten().fieldErrors);
    process.exit(1);
  }

  return result.data;
}

export const config = loadConfig();
