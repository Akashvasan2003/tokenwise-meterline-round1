import Link from "next/link";
import { ArrowRight, ChartNoAxesCombined, CircleDollarSign, Database, ShieldCheck } from "lucide-react";
import { WorkspaceNav } from "@/components/navigation/workspace-nav";

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[#080b14] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-10">
        <WorkspaceNav active="Overview" />
        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Workspace overview</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Your LLM cost workspace</h1>
          <p className="mt-3 text-slate-400">Start with the workloads you want to understand. TokenWise does not connect to provider billing or invent usage data.</p>
        </header>
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Workspace status">
          {[
            ["Workload drafts", "This browser", Database],
            ["Price source", "Published catalog", CircleDollarSign],
            ["Calculation", "Deterministic", ChartNoAxesCombined],
            ["Provider access", "Not connected", ShieldCheck],
          ].map(([label, value, Icon]) => (
            <article key={label as string} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <Icon size={18} className="text-violet-300" aria-hidden="true" />
              <p className="mt-4 text-sm text-slate-400">{label as string}</p>
              <p className="mt-1 font-medium text-white">{value as string}</p>
            </article>
          ))}
        </section>
        <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-violet-500/10 to-blue-500/5 p-6 sm:p-8">
          <p className="text-sm font-medium text-violet-200">No workload analysis yet</p>
          <h2 className="mt-2 text-2xl font-semibold">Add a workload to see a real estimate</h2>
          <p className="mt-2 max-w-2xl leading-7 text-slate-400">Enter request volume and average token counts. Review every value and assumption before calculating or saving a report.</p>
          <Link href="/app/workloads/new" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-500 px-5 py-3 font-semibold text-white hover:bg-violet-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300">
            Analyze workloads <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </main>
  );
}
