import "server-only";
import { getServerEnv } from "@/lib/env";

function escapeHtml(value: string): string { return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[char] ?? char); }
function usd(value: number | null): string { return value === null ? "unavailable" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value); }

async function sendResendEmail(to: string, subject: string, html: string): Promise<boolean> {
  const env = getServerEnv();
  if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) return false;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ from: env.RESEND_FROM_EMAIL, to: [to], subject, html }),
      signal: AbortSignal.timeout(10_000), cache: "no-store",
    });
    return response.ok;
  } catch { return false; }
}

export function createReportMailer() {
  return {
    sendReport(email: string, url: string, savingsUsd: number | null) {
      const safeUrl = escapeHtml(url);
      return sendResendEmail(email, "Your TokenWise LLM cost report", `<div style="font-family:Arial,sans-serif;color:#111827;max-width:600px"><p>Your TokenWise workload report is ready.</p><p>Estimated monthly savings: <strong>${escapeHtml(usd(savingsUsd))}</strong></p><p><a href="${safeUrl}">View your shareable report</a></p><p>This public report contains workload estimates only. It does not contain your contact details.</p></div>`);
    },
    async sendSalesNotification(lead: { email: string; companyName: string | null; role: string | null }, url: string) {
      const destination = getServerEnv().SALES_NOTIFICATION_EMAIL;
      if (!destination) return;
      const safeUrl = escapeHtml(url);
      const details = [lead.email, lead.companyName, lead.role].filter(Boolean).map((value) => `<li>${escapeHtml(value!)}</li>`).join("");
      await sendResendEmail(destination, "TokenWise: a team requested a conversation", `<div style="font-family:Arial,sans-serif"><p>A user requested a Meterline conversation.</p><ul>${details}</ul><p><a href="${safeUrl}">Open the public report</a></p></div>`);
    },
    sendPriceAlert(email: string, pricingVersion: string) {
      return sendResendEmail(email, "TokenWise model pricing catalog updated", `<div style="font-family:Arial,sans-serif;color:#111827"><p>The TokenWise public pricing catalog has been reviewed and updated.</p><p>Catalog version: <strong>${escapeHtml(pricingVersion)}</strong></p><p>Revisit your workload analysis to see how the current published prices affect your estimate.</p></div>`);
    },
  };
}
