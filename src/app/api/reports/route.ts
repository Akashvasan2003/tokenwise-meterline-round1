import { isIP } from "node:net";
import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { reportSubmissionSchema } from "@/lib/reports/schema";
import { ReportIpLimitError, createSupabaseReportStore } from "@/services/reports/supabase-report-store";
import { createReportMailer } from "@/services/reports/resend-mailer";
import { submitLeadReport } from "@/services/reports/report-service";
import { getServerEnv } from "@/lib/env";
import { consumeUpstashRateLimit, fixedWindowRateLimitKey } from "@/lib/rate-limit/upstash";

const BODY_LIMIT_BYTES = 100_000;
const DAILY_IP_SUBMISSION_LIMIT = 5;
const json = (status: number, code: string, message: string) => NextResponse.json({ code, message }, { status, headers: { "Cache-Control": "no-store" } });

function clientIp(request: NextRequest): string | null {
  const first = (request.headers.get("x-vercel-forwarded-for") ?? request.headers.get("x-forwarded-for"))?.split(",", 1)[0]?.trim();
  return first && isIP(first) !== 0 ? first : null;
}
async function limitedText(request: NextRequest): Promise<string | null> {
  const length = Number(request.headers.get("content-length"));
  if (Number.isFinite(length) && length > BODY_LIMIT_BYTES) return null;
  if (!request.body) return null;
  const reader = request.body.getReader(); const chunks: Uint8Array[] = []; let size = 0;
  try { while (true) { const { done, value } = await reader.read(); if (done) break; size += value.byteLength; if (size > BODY_LIMIT_BYTES) { await reader.cancel(); return null; } chunks.push(value); } }
  finally { reader.releaseLock(); }
  const body = new Uint8Array(size); let offset = 0; for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength; }
  try { return new TextDecoder("utf-8", { fatal: true }).decode(body); } catch { return null; }
}

export async function POST(request: NextRequest) {
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) return json(415, "unsupported_media_type", "Send a JSON report request.");
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) return json(403, "origin_not_allowed", "This request could not be accepted.");
  const text = await limitedText(request).catch(() => null);
  if (text === null) return json(413, "request_too_large", "The submission is too large. Remove workloads and try again.");
  let body: unknown; try { body = JSON.parse(text); } catch { return json(400, "invalid_json", "The submission was not valid JSON."); }
  const parsed = reportSubmissionSchema.safeParse(body);
  if (!parsed.success) return json(400, "invalid_submission", "Check the email address and workload values, then try again.");

  let env;
  try { env = getServerEnv(); } catch { return json(503, "server_not_configured", "Report saving is unavailable right now. Your analysis remains in this browser."); }
  if (!env.APP_URL || !env.REPORT_RATE_LIMIT_SALT) return json(503, "report_protection_not_configured", "Report sharing is not configured. Your analysis remains in this browser.");
  const ip = clientIp(request);
  if (!ip) return json(503, "client_ip_unavailable", "We could not safely rate-limit this request. Try again later.");
  const ipHash = createHash("sha256").update(`${env.REPORT_RATE_LIMIT_SALT}:${ip}`).digest("hex");
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) return json(503, "rate_limit_not_configured", "Report rate limiting is not configured. Your analysis remains in this browser.");
  const rateLimit = await consumeUpstashRateLimit({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN, key: fixedWindowRateLimitKey("report", ipHash), limit: 5, windowSeconds: 60 });
  if (rateLimit === "unavailable") return json(503, "rate_limit_unavailable", "Report rate limiting is unavailable. Your analysis remains in this browser.");
  if (rateLimit === "limited") return json(429, "rate_limited", "Please wait a minute before submitting another report.");

  try {
    const result = await submitLeadReport(parsed.data, { store: createSupabaseReportStore(DAILY_IP_SUBMISSION_LIMIT), mailer: createReportMailer(), publicBaseUrl: env.APP_URL, ipHash });
    return NextResponse.json({ reportUrl: result.reportUrl, emailSent: result.emailSent }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof ReportIpLimitError) return json(429, "rate_limited", "The daily report limit for this network has been reached.");
    return json(503, "report_save_failed", "We could not save this report. Your analysis remains in this browser; please try again later.");
  }
}





