export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];


type Table<Row, Insert, Update = Partial<Insert>> = { Row: Row; Insert: Insert; Update: Update; Relationships: [] };
type ReportRow = { id: string; public_token: string; report_data: Json; created_at: string };
type LeadRow = { id: string; report_id: string; email: string; company_name: string | null; role: string | null; monthly_spend_band: string | null; request_sales_call: boolean; price_alert_opt_in: boolean; created_at: string };
type PriceAlertRow = { id: string; email: string; last_notified_pricing_version: string; active: boolean; created_at: string; updated_at: string };
type ReportIpRow = { budget_date: string; ip_hash: string; request_count: number };

/** Regenerate from Supabase after applying migrations; these declarations keep server RPC/table calls typed in this foundation. */
export type Database = { public: {
  Tables: {
    tokenwise_public_reports: Table<ReportRow, Omit<ReportRow, "created_at"> & { created_at?: string }>;
    tokenwise_leads: Table<LeadRow, Omit<LeadRow, "id" | "created_at"> & { id?: string; created_at?: string }>;
    tokenwise_price_alert_subscriptions: Table<PriceAlertRow, Omit<PriceAlertRow, "id" | "created_at" | "updated_at"> & { id?: string; created_at?: string; updated_at?: string }>;
    tokenwise_report_daily_ip_counts: Table<ReportIpRow, ReportIpRow>;
  };
  Views: Record<string, never>;
  Functions: {
    reserve_ai_intake_spend: { Args: { p_ip_hash: string; p_reservation_id: string; p_reserve_micro_usd: number; p_daily_ip_limit: number; p_daily_cap_micro_usd: number }; Returns: Json };
    finalize_ai_intake_spend: { Args: { p_reservation_id: string; p_actual_micro_usd: number }; Returns: boolean };
    create_tokenwise_report_submission: { Args: { p_report_id: string; p_public_token: string; p_report_data: Json; p_email: string; p_company_name: string | null; p_role: string | null; p_monthly_spend_band: string | null; p_request_sales_call: boolean; p_price_alert_opt_in: boolean; p_catalog_version: string; p_ip_hash: string; p_daily_ip_limit: number }; Returns: Json };
    list_tokenwise_price_alert_subscriptions: { Args: { p_catalog_version: string; p_limit?: number }; Returns: PriceAlertRow[] };
    mark_tokenwise_price_alert_sent: { Args: { p_subscription_id: string; p_catalog_version: string }; Returns: boolean };
  };
  Enums: Record<string, never>;
  CompositeTypes: Record<string, never>;
} };
