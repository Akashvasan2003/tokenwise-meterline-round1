import Link from "next/link";
import { WorkspaceNav } from "@/components/navigation/workspace-nav";
import { MODEL_CATALOG } from "@/lib/models/catalog";
import { MODEL_PRICING, PRICING_VERSION } from "@/lib/pricing/catalog";
import { assessmentForModel } from "@/lib/pricing/quality";

const usd = (value: number | null) => value === null ? "Unavailable" : `$${value.toFixed(value < 1 ? 3 : 2)} / 1M`;

export default function ModelsPage() {
  const models = MODEL_CATALOG.filter((model) => !("selectable" in model) || model.selectable !== false);
  return (
    <main className="min-h-screen bg-[#080b14] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <WorkspaceNav active="Model catalog" />
        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Versioned model catalog</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Models and published prices</h1>
          <p className="mt-3 text-slate-400">Rates are USD per million tokens from the catalog snapshot. Quality tiers are planning judgments, not a promise of equivalent output.</p>
        </header>
        <div className="grid gap-4 md:grid-cols-2">
          {models.map((model) => {
            const pricing = MODEL_PRICING[model.id];
            const quality = assessmentForModel(model.id);
            return (
              <article key={model.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><p className="text-xs uppercase tracking-wider text-slate-500">{model.provider}</p><h2 className="mt-1 text-lg font-semibold">{model.name}</h2></div>
                  <span className="rounded-full border border-violet-300/20 px-3 py-1 text-xs text-violet-200">{quality?.tier ?? "Not tiered"}{("status" in model && model.status === "preview") ? "   Preview" : ""}</span>
                </div>
                <p className="mt-4 font-mono text-sm text-slate-400">{model.id}</p>
                <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                  <div><dt className="text-slate-500">Input</dt><dd className="mt-1">{usd(pricing?.standard.inputUsdPerMillion ?? null)}</dd></div>
                  <div><dt className="text-slate-500">Output</dt><dd className="mt-1">{usd(pricing?.standard.outputUsdPerMillion ?? null)}</dd></div>
                  <div><dt className="text-slate-500">Cached input</dt><dd className="mt-1">{usd(pricing?.standard.cachedInputUsdPerMillion ?? null)}</dd></div>
                  <div><dt className="text-slate-500">Batch</dt><dd className="mt-1">{pricing?.batchSupported === true ? "Supported" : pricing?.batchSupported === false ? "Unavailable" : "Unknown"}</dd></div>
                </dl>
                {pricing?.priceNote && <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-6 text-slate-400">{pricing.priceNote}</p>}
                {("status" in model && model.status === "preview") && <p className="mt-3 text-xs text-amber-200">Preview availability and pricing may change; verify before production use.</p>}
              </article>
            );
          })}
        </div>
        <p className="text-sm text-slate-500">Price version: {PRICING_VERSION}. <Link href="/app/optimizations" className="text-violet-300 underline underline-offset-4">Review how estimates work</Link>.</p>
      </div>
    </main>
  );
}
