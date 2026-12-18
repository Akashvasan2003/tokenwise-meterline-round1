import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const faqs = [
  ["Does TokenWise connect to my provider bill?", "No. The current estimator uses workload volumes that you enter and public list prices. It does not import invoices or observe production traffic."],
  ["How are cost estimates calculated?", "A deterministic TypeScript engine multiplies request and token volumes by the selected catalog rates. It applies documented optimizations to disjoint traffic cohorts. The pricing version and assumptions are shown with results."],
  ["Are savings guaranteed?", "No. Cache hits, eligible traffic, model quality, and committed-capacity terms can differ from assumptions. Test candidate models on your workloads and compare estimates with your provider invoice."],
  ["Does AI invent missing token counts?", "The optional Gemini intake must mark missing counts and request confirmation. You review and edit extracted values before calculating. Manual entry works without Gemini."],
  ["Where are draft values stored?", "Workload draft fields are stored in this browser's localStorage. The free-text AI description is sent to Gemini only when you ask for extraction and is not saved by the app."],
  ["What information is public in a shareable report?", "Anyone with the unique report URL can view generated workload labels, model choices, request/token volumes, assumptions, and cost estimates. Email, company name, role, and other lead details are stored separately and excluded from public report data."],
  ["How do price-change alerts work?", "If a configured deployment offers the opt-in, the address is stored privately and the scheduled alert job sends a notice when the catalog version changes. This needs Supabase, Resend, and a configured protected cron job."],
  ["Can I use workload analysis without API keys?", "Yes. Manual input and cost calculation run without an AI key. Gemini is optional. Saving reports and sending email require the service configuration described in the README."],
];

export default function FaqPage() {
  return (
    <main className="min-h-screen bg-[#080b14] px-4 py-10 text-slate-100 sm:px-6">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"><ArrowLeft size={16} aria-hidden="true" /> Back to TokenWise</Link>
        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Frequently asked questions</p>
        <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">TokenWise, clearly explained</h1>
        <div className="mt-8 space-y-3">{faqs.map(([question, answer]) => <details key={question} className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5"><summary className="cursor-pointer list-none font-medium marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-300">{question}</summary><p className="mt-3 text-sm leading-7 text-slate-400">{answer}</p></details>)}</div>
        <p className="mt-8 text-sm text-slate-500">More details are on the <Link className="text-violet-300 underline underline-offset-4" href="/privacy">privacy information page</Link>.</p>
      </article>
    </main>
  );
}
