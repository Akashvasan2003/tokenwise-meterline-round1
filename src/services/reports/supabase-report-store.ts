import "server-only";
import { randomUUID } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { PRICING_VERSION } from "@/lib/pricing/catalog";
import type { Json } from "@/types/database";
import type { StoredLeadReport, ReportStore } from "./report-service";

export class ReportIpLimitError extends Error { constructor() { super("report_ip_limit"); this.name = "ReportIpLimitError"; } }
export class ReportPersistenceError extends Error { constructor() { super("report_persistence_failed"); this.name = "ReportPersistenceError"; } }

export function createSupabaseReportStore(dailyLimit = 5): ReportStore {
  return {
    async saveLeadReport(value: StoredLeadReport) {
      const admin = createAdminClient();
      const { data, error } = await admin.rpc("create_tokenwise_report_submission", {
        p_report_id: randomUUID(),
        p_public_token: value.token,
        p_report_data: value.report as unknown as Json,
        p_email: value.lead.email,
        p_company_name: value.lead.companyName,
        p_role: value.lead.role,
        p_monthly_spend_band: value.lead.monthlySpendBand,
        p_request_sales_call: value.lead.requestSalesCall,
        p_price_alert_opt_in: value.lead.priceAlertOptIn,
        p_catalog_version: PRICING_VERSION,
        p_ip_hash: value.ipHash,
        p_daily_ip_limit: dailyLimit,
      });
      if (error) throw new ReportPersistenceError();
      const result = data as { allowed?: boolean; reason?: string } | null;
      if (result?.allowed === false && result.reason === "ip_limit") throw new ReportIpLimitError();
      if (result?.allowed !== true) throw new ReportPersistenceError();
    },
    async findPublicReport(token: string) {
      const admin = createAdminClient();
      const { data, error } = await admin.from("tokenwise_public_reports").select("report_data").eq("public_token", token).maybeSingle();
      if (error) throw new ReportPersistenceError();
      return data;
    },
  };
}

