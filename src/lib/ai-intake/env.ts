import "server-only";
import { z } from "zod";

const aiIntakeEnvSchema = z.object({
  GEMINI_API_KEY: z.string().trim().min(1).optional(),
  AI_INTAKE_RATE_LIMIT_SALT: z.string().min(32).optional(),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().trim().min(1).optional(),
});

export function getAiIntakeEnv() {
  return aiIntakeEnvSchema.safeParse({
    GEMINI_API_KEY: process.env.GEMINI_API_KEY || undefined,
    AI_INTAKE_RATE_LIMIT_SALT: process.env.AI_INTAKE_RATE_LIMIT_SALT || undefined,
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL || undefined,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN || undefined,
  });
}
