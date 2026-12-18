import Link from "next/link";
import { ArrowRight, Check, CircleHelp } from "lucide-react";
import { WorkspaceNav } from "@/components/navigation/workspace-nav";

const stages = [
  ["1. Select an eligible base model", "The engine filters models by the selected task family, quality setting, public prices, and documented support. The cheapest matching candidate becomes the modeled base; this does not establish equal production quality."],
  ["2. Apply prompt caching", "Eligible repeated-prefix input is priced at the published cached-input rate where the provider documents one. Cache thresholds and hit rates vary. Warm-cache savings assume every indicated prefix hits and exclude cache writes."],
  ["3. Apply batch pricing", "Only requests marked eligible for 24-hour processing enter batch pricing, and only when the provider lists support. Batch traffic is separated from cached traffic whenever provider discounts cannot stack."],
  ["4. Model routing", "The scenario assumes 70% of remaining requests are easy enough for an eligible lower-cost model. This is a planning assumption, not measured traffic or an automatic production route."],
  ["5. Model committed capacity", "A further assumed 20% discount is applied to remaining eligible spend. This is a Meterline planning assumption, not a provider quote or currently configured contract."],
];

export default function OptimizationsPage() {
  return (
    <main className="min-h-screen bg-[#080b14] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-8">
        <WorkspaceNav active="How optimization works" />
        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Transparent scenarios</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">How the optimization estimate works</h1>
          <p className="mt-3 leading-7 text-slate-400">The calculation is deterministic and ordered. Each stage uses only the traffic remaining after earlier stages, so the same request is not counted twice in a scenario.</p>
        </header>
        <ol className="space-y-4">
          {stages.map(([title, detail]) => (
            <li key={title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
              <div className="flex items-start gap-4"><span className="mt-0.5 rounded-full bg-violet-500/15 p-2 text-violet-200"><Check size={17} aria-hidden="true" /></span><div><h2 className="font-semibold">{title}</h2><p className="mt-2 leading-7 text-slate-400">{detail}</p></div></div>
            </li>
          ))}
        </ol>
        <aside className="flex gap-3 rounded-xl border border-amber-300/20 bg-amber-300/5 p-4 text-sm leading-6 text-amber-100">
          <CircleHelp className="mt-1 shrink-0" size={17} aria-hidden="true" />
          <p>Recommendations are estimates. Validate a candidate on representative prompts and acceptance criteria, and compare the published catalog version with your actual provider bill.</p>
        </aside>
        <Link href="/app/workloads/new" className="inline-flex items-center gap-2 rounded-xl bg-violet-500 px-5 py-3 font-semibold text-white hover:bg-violet-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300">
          Analyze a workload <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </main>
  );
}
