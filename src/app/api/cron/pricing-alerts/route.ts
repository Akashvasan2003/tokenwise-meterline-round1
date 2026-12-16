import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { PRICING_VERSION } from "@/lib/pricing/catalog";
import { getServerEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { createReportMailer } from "@/services/reports/resend-mailer";

function authorized(request: NextRequest, secret: string): boolean {
  const supplied = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const left = Buffer.from(supplied); const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function GET(request: NextRequest) {
  let env;
  try { env = getServerEnv(); } catch { return NextResponse.json({ error: "not_configured" }, { status: 503 }); }
  if (!env.CRON_SECRET || !authorized(request, env.CRON_SECRET)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) return NextResponse.json({ error: "mail_not_configured" }, { status: 503 });
  try {
    const admin = createAdminClient();
    const { data, error } = await admin.rpc("list_tokenwise_price_alert_subscriptions", { p_catalog_version: PRICING_VERSION, p_limit: 500 });
    if (error || !data) return NextResponse.json({ error: "alert_list_unavailable" }, { status: 503 });
    const mailer = createReportMailer(); let sent = 0; let failed = 0;
    for (const subscription of data) {
      const delivered = await mailer.sendPriceAlert(subscription.email, PRICING_VERSION);
      if (!delivered) { failed += 1; continue; }
      const updated = await admin.rpc("mark_tokenwise_price_alert_sent", { p_subscription_id: subscription.id, p_catalog_version: PRICING_VERSION });
      if (updated.data === true && !updated.error) sent += 1; else failed += 1;
    }
    return NextResponse.json({ sent, failed }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "alert_delivery_unavailable" }, { status: 503 }); }
}

