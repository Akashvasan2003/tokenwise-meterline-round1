import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const sections = [
  ["Workload drafts", "The workload form stores its model and volume fields in localStorage in your browser so a draft survives reloads. Drafts are not sent to TokenWise until you request AI extraction or submit a report."],
  ["Optional AI extraction", "If you choose Extract for review, the description is sent from this app's server to the configured Gemini API. The app does not save that description to the workload draft or include it in the report. Do not include names, secrets, credentials, or customer-identifying content."],
  ["Saved reports and lead details", "When you submit the email form, the server recalculates the workloads and stores an anonymized public report separately from your private email, company, role, spend band, and contact preferences in Supabase. Public reports use generated workload labels and a hard-to-guess URL. Anyone with that URL can view the report's model choices, volumes, and cost estimates."],
  ["Email and price alerts", "If configured, Resend delivers the report link and opted-in price-change notices. A delivery failure does not remove an already saved report. Report and email delivery need server-side Supabase and Resend configuration."],
  ["Security and limits", "AI requests use server-side credentials and a persistent daily spend cap. IP rate limits require the configured server-side protection services. Public report endpoints expose only validated public-report fields; private lead records are not returned."],
  ["Retention and control", "This checkout does not implement account-based data export or deletion. Browser drafts can be removed by clearing this site's local storage. Saved report/lead retention and deletion need an operator process before production use; do not submit personal or sensitive information to an unconfigured deployment."],
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#080b14] px-4 py-10 text-slate-100 sm:px-6">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"><ArrowLeft size={16} aria-hidden="true" /> Back to TokenWise</Link>
        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Privacy information</p>
        <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">How TokenWise handles data</h1>
        <p className="mt-4 leading-7 text-slate-400">This page describes the current application behavior. Before collecting real customer data in production, the operator must configure a privacy contact, retention/deletion process, and final legal notice for the deployed service.</p>
        <div className="mt-8 space-y-4">{sections.map(([title, body]) => <section key={title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"><h2 className="font-semibold">{title}</h2><p className="mt-2 text-sm leading-7 text-slate-400">{body}</p></section>)}</div>
        <p className="mt-8 text-sm text-slate-500">Read the <Link className="text-violet-300 underline underline-offset-4" href="/faq">frequently asked questions</Link> or return to the <Link className="text-violet-300 underline underline-offset-4" href="/">landing page</Link>.</p>
      </article>
    </main>
  );
}
