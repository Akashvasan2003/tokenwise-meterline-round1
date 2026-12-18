import { z } from "zod";

const publicEnvSchema = z.object({ NEXT_PUBLIC_SUPABASE_URL: z.string().url(), NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1) });
const serverEnvSchema = publicEnvSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  GEMINI_API_KEY: z.string().trim().min(1).optional(),
  AI_INTAKE_RATE_LIMIT_SALT: z.string().min(32).optional(),
  REPORT_RATE_LIMIT_SALT: z.string().min(32).optional(),
  APP_URL: z.string().url().optional(),
  RESEND_API_KEY: z.string().trim().min(1).optional(),
  RESEND_FROM_EMAIL: z.string().trim().min(1).max(200).optional(),
  SALES_NOTIFICATION_EMAIL: z.string().email().optional(),
  METERLINE_BOOKING_URL: z.string().url().optional(),
  CRON_SECRET: z.string().min(32).optional(),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().trim().min(1).optional(),
});
export function getPublicEnv() { return publicEnvSchema.parse({ NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY }); }
export function getServerEnv() { return serverEnvSchema.parse({ NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || undefined, GEMINI_API_KEY: process.env.GEMINI_API_KEY || undefined, AI_INTAKE_RATE_LIMIT_SALT: process.env.AI_INTAKE_RATE_LIMIT_SALT || undefined, REPORT_RATE_LIMIT_SALT: process.env.REPORT_RATE_LIMIT_SALT || undefined, APP_URL: process.env.APP_URL || undefined, RESEND_API_KEY: process.env.RESEND_API_KEY || undefined, RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL || undefined, SALES_NOTIFICATION_EMAIL: process.env.SALES_NOTIFICATION_EMAIL || undefined, METERLINE_BOOKING_URL: process.env.METERLINE_BOOKING_URL || undefined, CRON_SECRET: process.env.CRON_SECRET || undefined, UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL || undefined, UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN || undefined }); }
