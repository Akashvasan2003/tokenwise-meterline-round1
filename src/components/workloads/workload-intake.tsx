"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Check, Copy, LoaderCircle, Plus, Sparkles, Trash2 } from "lucide-react";
import { MODEL_CATALOG, MODEL_TIER_LABELS, PROVIDERS, PROVIDER_LABELS, modelsForProvider, type ProviderId } from "@/lib/models/catalog";
import { extractionResponseSchema, type ExtractedFieldName, type ExtractedWorkload, type ExtractionResponse } from "@/lib/ai-intake/schema";
import { QUALITY_REQUIREMENTS, TASK_TYPES, workloadDraftListSchema, workloadLineListSchema, type WorkloadDraft } from "@/lib/workloads/schema";
import { calculateWorkloadCosts, type WorkloadCostResult } from "@/lib/pricing/engine";
import { modelHasTokenPrices } from "@/lib/pricing/catalog";

function usd(value: number | null) { return value === null ? "Unavailable" : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 4 }).format(value); }

const STORAGE_KEY = "tokenwise:workloads:v1";
const MAX_DESCRIPTION_CHARS = 4_000;
const TASK_LABELS: Record<(typeof TASK_TYPES)[number], string> = {
  chat: "Chat", classification_extraction: "Classification / extraction", summarisation: "Summarisation",
  code_generation: "Code generation", rag_qa: "RAG / Q&A", agentic_multi_step: "Agentic / multi-step",
};
const QUALITY_LABELS: Record<(typeof QUALITY_REQUIREMENTS)[number], string> = {
  frontier_required: "Must stay frontier", good_enough: "Good enough is fine", cheapest_that_works: "Cheapest that works",
};
type NumberField = "requestsPerMonth" | "avgInputTokens" | "avgOutputTokens" | "repeatedPrefixPercent" | "batchEligibleRequests";
type ReviewValueField = Exclude<ExtractedFieldName, "provenance" | "rationales">;
type ApiError = { code?: string; message?: string };

function newDraft(index: number, id = `initial-${index}`): WorkloadDraft {
  const provider: ProviderId = "openai";
  return { id, label: `Workload ${index}`, provider, modelId: modelsForProvider(provider)[0].id, requestsPerMonth: null, avgInputTokens: null, avgOutputTokens: null, taskType: "chat", qualityRequirement: "good_enough", repeatedPrefixPercent: null, batchEligibleRequests: null };
}
function parseNumber(value: string): number | null { if (value.trim() === "") return null; const number = Number(value); return Number.isFinite(number) ? number : Number.NaN; }
function fieldTitle(field: ReviewValueField): string {
  const labels: Record<ReviewValueField, string> = { label: "Workload name", provider: "Provider", modelId: "Model", requestsPerMonth: "Requests / month", avgInputTokens: "Avg input tokens", avgOutputTokens: "Avg output tokens", taskType: "Task type", qualityRequirement: "Quality requirement", repeatedPrefixPercent: "Repeated prefix %", batchEligibleRequests: "24-hour batch requests" };
  return labels[field];
}
function OriginTag({ source }: { source: "explicit" | "assumption" | "missing" }) {
  const label = source === "explicit" ? "From description" : source === "assumption" ? "Inferred - review" : "Needs your input";
  const classes = source === "explicit" ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-200" : source === "assumption" ? "border-amber-300/25 bg-amber-300/10 text-amber-100" : "border-rose-300/25 bg-rose-300/10 text-rose-100";
  return <span className={`rounded-full border px-2 py-0.5 text-[10px] ${classes}`}>{label}</span>;
}
function FieldLabel({ children, source }: { children: React.ReactNode; source?: "explicit" | "assumption" | "missing" }) {
  return <span className="mb-1.5 flex min-h-5 flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-300">{children}{source && <OriginTag source={source} />}</span>;
}

export default function WorkloadIntake() {
  const [lines, setLines] = useState<WorkloadDraft[]>([newDraft(1)]);
  const [storageReady, setStorageReady] = useState(false);
  const [description, setDescription] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [review, setReview] = useState<ExtractionResponse | null>(null);
  const [intakeError, setIntakeError] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [validationMessages, setValidationMessages] = useState<string[]>([]);
  const [savedMessage, setSavedMessage] = useState("");
  const [costResults, setCostResults] = useState<WorkloadCostResult[] | null>(null);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = workloadDraftListSchema.safeParse(JSON.parse(stored));
        // eslint-disable-next-line react-hooks/set-state-in-effect -- Hydrate browser-only localStorage after the server render.
        if (parsed.success) setLines(parsed.data);
      }
    } catch {
      setSavedMessage("Saved workload drafts could not be read. You can continue with a new form.");
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Report the failed external localStorage write.
      setSavedMessage("Browser storage is unavailable. Keep this tab open while you enter workloads.");
    }
  }, [lines, storageReady]);

  const canExtract = useMemo(() => description.trim().length > 0 && description.length <= MAX_DESCRIPTION_CHARS, [description]);
  const updateLine = (id: string, changes: Partial<WorkloadDraft>) => {
    setLines((current) => current.map((line) => line.id === id ? { ...line, ...changes } : line));
    setValidationMessages([]);
    setSavedMessage("");
  };

  function changeProvider(id: string, provider: ProviderId) {
    const defaultModel = modelsForProvider(provider)[0];
    updateLine(id, { provider, modelId: defaultModel.id });
  }

  function addLine() {
    if (lines.length >= 50) { setSavedMessage("A workload can contain at most 50 lines."); return; }
    setLines((current) => [...current, newDraft(current.length + 1, window.crypto.randomUUID())]);
    setCostResults(null);
  }

  function duplicateLine(line: WorkloadDraft) {
    if (lines.length >= 50) { setSavedMessage("A workload can contain at most 50 lines."); return; }
    setLines((current) => [...current, { ...line, id: window.crypto.randomUUID(), label: `${line.label} copy` }]);
    setCostResults(null);
  }

  async function extractDescription() {
    if (!canExtract || isExtracting) return;
    setIsExtracting(true);
    setIntakeError("");
    setReviewError("");
    setReview(null);
    try {
      const response = await fetch("/api/ai-intake", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ description }) });
      const payload: unknown = await response.json();
      if (!response.ok) {
        const apiError = payload as ApiError;
        throw new Error(apiError.message || "AI intake is unavailable. Continue with manual entry.");
      }
      const parsed = extractionResponseSchema.safeParse(payload);
      if (!parsed.success) throw new Error("The AI response did not match the expected workload format. Continue with manual entry.");
      setReview(parsed.data);
    } catch (error) {
      setIntakeError(error instanceof Error ? error.message : "AI intake failed. Continue with manual entry.");
    } finally {
      setIsExtracting(false);
    }
  }

  function editReviewedField<K extends ReviewValueField>(index: number, field: K, value: ExtractedWorkload[K]["value"]) {
    setReview((current) => {
      if (!current) return current;
      const nextLines = current.lines.map((line, lineIndex) => {
        if (lineIndex !== index) return line;
        const source = value === null ? "missing" : "explicit";
        return { ...line, [field]: { value, source, rationale: value === null ? "Please provide or confirm this value." : "" } } as ExtractedWorkload;
      });
      return { ...current, lines: nextLines };
    });
    setReviewError("");
  }

  function acceptReview() {
    if (!review) return;
    const drafts = review.lines.map((line) => ({
      id: window.crypto.randomUUID(), label: line.label.value ?? "", provider: line.provider.value ?? "openai", modelId: line.modelId.value ?? "",
      requestsPerMonth: line.requestsPerMonth.value, avgInputTokens: line.avgInputTokens.value, avgOutputTokens: line.avgOutputTokens.value,
      taskType: line.taskType.value ?? "chat", qualityRequirement: line.qualityRequirement.value ?? "good_enough",
      repeatedPrefixPercent: line.repeatedPrefixPercent.value, batchEligibleRequests: line.batchEligibleRequests.value,
    }));
    if (lines.length + drafts.length > 50) {
      setReviewError("Remove some manual lines before adding these workloads. A project supports at most 50 lines.");
      return;
    }
    const parsed = workloadLineListSchema.safeParse(drafts);
    if (!parsed.success) {
      setReviewError("Some fields are missing or invalid. Fill every highlighted value and review the inferred values before adding these lines.");
      return;
    }
    setLines((current) => [...current, ...parsed.data]);
    setCostResults(null);
    setReview(null);
    setDescription("");
    setSavedMessage("Reviewed workloads were added to your manual inputs.");
  }

  function validateManualInputs() {
    const parsed = workloadLineListSchema.safeParse(lines);
    if (!parsed.success) {
      const messages = [...new Set(parsed.error.issues.map((issue) => `${String(issue.path[0] ?? "Workloads")}: ${issue.message}`))];
      setValidationMessages(messages);
      setSavedMessage("");
      return;
    }
    setValidationMessages([]);
    setCostResults(calculateWorkloadCosts(parsed.data));
    setSavedMessage("Analysis uses published token prices and explicit planning assumptions. Review the results below.");
  }

  const inputClass = "w-full rounded-lg border border-white/10 bg-[#0b101d] px-3 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-violet-400/70 focus:ring-2 focus:ring-violet-400/20";
  const selectClass = `${inputClass} pr-8`;

  return <div className="space-y-7">
    <section className="rounded-2xl border border-violet-300/15 bg-gradient-to-br from-violet-500/[0.09] to-blue-500/[0.035] p-5 sm:p-7" aria-labelledby="ai-intake-title">
      <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl border border-violet-300/15 bg-violet-400/10 text-violet-200"><Sparkles size={19} aria-hidden="true" /></span><div><h2 id="ai-intake-title" className="text-lg font-semibold">Start with a description</h2><p className="mt-1 text-sm leading-6 text-slate-400">AI can draft workload fields for review. Missing token counts stay blank until you confirm them.</p></div></div>
      <label className="mt-5 block"><span className="mb-2 block text-sm font-medium text-slate-200">Describe your workloads</span><textarea className={`${inputClass} min-h-32 resize-y leading-6`} maxLength={MAX_DESCRIPTION_CHARS} value={description} onChange={(event) => setDescription(event.currentTarget.value)} placeholder="Example: Our support assistant handles about 12,000 chats each month. We estimate around 850 input and 180 output tokens per request, use Claude Sonnet, and can batch a quarter of requests within 24 hours." aria-describedby="description-help" /></label>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3"><span id="description-help" className="text-xs text-slate-500">Maximum {MAX_DESCRIPTION_CHARS.toLocaleString()} characters. This description is sent to Gemini but is not saved in browser storage.</span><span className="text-xs tabular-nums text-slate-500">{description.length}/{MAX_DESCRIPTION_CHARS}</span></div>
      <div className="mt-4 flex flex-wrap items-center gap-3"><button type="button" onClick={extractDescription} disabled={!canExtract || isExtracting} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-violet-200 px-4 text-sm font-semibold text-violet-950 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50">{isExtracting ? <LoaderCircle className="animate-spin" size={16} aria-hidden="true" /> : <Sparkles size={16} aria-hidden="true" />}{isExtracting ? "Extracting..." : "Extract for review"}</button><span className="text-xs text-slate-500">Manual entry below does not need an AI key.</span></div>
      {intakeError && <div role="alert" className="mt-4 flex gap-2 rounded-lg border border-amber-300/20 bg-amber-300/[0.07] p-3 text-sm text-amber-100"><AlertCircle className="mt-0.5 shrink-0" size={16} aria-hidden="true" /><span>{intakeError} Manual entry remains available below.</span></div>}
      {review && <div className="mt-6 space-y-4 border-t border-white/10 pt-5" aria-live="polite"><div><h3 className="font-semibold">Review extracted fields</h3><p className="mt-1 text-xs leading-5 text-slate-400">Amber values are assumptions. Red values need your input. Edit each value before adding the workload. No calculations happen on this screen.</p></div>
        {review.lines.map((line, index) => {
          const provider = line.provider.value;
          const reviewInput = (field: NumberField, value: number | null, min: number, max: number, step = 1) => <label key={field} className="block"><FieldLabel source={line[field].source}>{fieldTitle(field)}</FieldLabel><input className={inputClass} type="number" min={min} max={max} step={step} value={value ?? ""} onChange={(event) => editReviewedField(index, field, parseNumber(event.currentTarget.value))} /><small className="mt-1 block text-xs text-slate-500">{line[field].rationale}</small></label>;
          return <article key={`${line.label.value ?? "workload"}-${index}`} className="rounded-xl border border-white/10 bg-[#0b101d]/80 p-4 sm:p-5"><h4 className="mb-4 text-sm font-semibold">Draft {index + 1}</h4><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label><FieldLabel source={line.label.source}>Workload name</FieldLabel><input className={inputClass} value={line.label.value ?? ""} onChange={(event) => editReviewedField(index, "label", event.currentTarget.value || null)} /><small className="mt-1 block text-xs text-slate-500">{line.label.rationale}</small></label>
            <label><FieldLabel source={line.provider.source}>Provider</FieldLabel><select className={selectClass} value={provider ?? ""} onChange={(event) => { const next = event.currentTarget.value as ProviderId | ""; editReviewedField(index, "provider", next || null); if (next && !modelsForProvider(next).some((model) => model.id === line.modelId.value)) editReviewedField(index, "modelId", null); }}><option value="">Choose a provider</option>{PROVIDERS.map((id) => <option key={id} value={id}>{PROVIDER_LABELS[id]}</option>)}</select><small className="mt-1 block text-xs text-slate-500">{line.provider.rationale}</small></label>
            <label><FieldLabel source={line.modelId.source}>Model</FieldLabel><select className={selectClass} value={line.modelId.value ?? ""} onChange={(event) => editReviewedField(index, "modelId", event.currentTarget.value || null)}><option value="">Choose a model</option>{(provider ? modelsForProvider(provider) : MODEL_CATALOG).map((model) => <option key={model.id} value={model.id}>{model.name} - {MODEL_TIER_LABELS[model.tier]}</option>)}</select><small className="mt-1 block text-xs text-slate-500">{line.modelId.rationale}</small></label>
            {reviewInput("requestsPerMonth", line.requestsPerMonth.value, 1, 100_000_000)}
            {reviewInput("avgInputTokens", line.avgInputTokens.value, 0, 1_000_000)}
            {reviewInput("avgOutputTokens", line.avgOutputTokens.value, 0, 1_000_000)}
            <label><FieldLabel source={line.taskType.source}>Task type</FieldLabel><select className={selectClass} value={line.taskType.value ?? ""} onChange={(event) => editReviewedField(index, "taskType", (event.currentTarget.value || null) as ExtractedWorkload["taskType"]["value"])}><option value="">Choose a task type</option>{TASK_TYPES.map((task) => <option key={task} value={task}>{TASK_LABELS[task]}</option>)}</select><small className="mt-1 block text-xs text-slate-500">{line.taskType.rationale}</small></label>
            <label><FieldLabel source={line.qualityRequirement.source}>Quality requirement</FieldLabel><select className={selectClass} value={line.qualityRequirement.value ?? ""} onChange={(event) => editReviewedField(index, "qualityRequirement", (event.currentTarget.value || null) as ExtractedWorkload["qualityRequirement"]["value"])}><option value="">Choose a quality requirement</option>{QUALITY_REQUIREMENTS.map((quality) => <option key={quality} value={quality}>{QUALITY_LABELS[quality]}</option>)}</select><small className="mt-1 block text-xs text-slate-500">{line.qualityRequirement.rationale}</small></label>
            {reviewInput("repeatedPrefixPercent", line.repeatedPrefixPercent.value, 0, 100, 0.1)}
            {reviewInput("batchEligibleRequests", line.batchEligibleRequests.value, 0, 100_000_000)}
          </div></article>;
        })}
        {review.notes.length > 0 && <ul className="list-disc space-y-1 pl-5 text-xs text-slate-400">{review.notes.map((note, index) => <li key={index}>{note}</li>)}</ul>}
        {reviewError && <p role="alert" className="text-sm text-rose-200">{reviewError}</p>}
        <button type="button" onClick={acceptReview} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-violet-300/25 bg-violet-300/10 px-4 text-sm font-semibold text-violet-100 hover:bg-violet-300/15"><Check size={16} aria-hidden="true" />I reviewed these values - add workloads</button>
      </div>}
    </section>

    <section className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-7" aria-labelledby="manual-intake-title">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Manual input</p><h2 id="manual-intake-title" className="mt-2 text-xl font-semibold">Workload lines</h2><p className="mt-1 text-sm text-slate-400">Enter one line per workload. Blank numeric fields stay blank; the form never guesses token counts.</p></div><button type="button" onClick={addLine} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 px-3 text-sm font-medium hover:border-violet-300/50"><Plus size={16} aria-hidden="true" />Add workload</button></div>
      <div className="mt-5 space-y-4">{lines.map((line, index) => <article key={line.id} className="rounded-xl border border-white/10 bg-[#0b101d]/80 p-4 sm:p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-medium">Workload {index + 1}</h3><p className="text-xs text-slate-500">Changes save to this browser automatically.</p></div><div className="flex items-center gap-1"><button type="button" onClick={() => duplicateLine(line)} className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-xs text-slate-300 hover:bg-white/5" aria-label={`Duplicate ${line.label}`}><Copy size={14} aria-hidden="true" />Duplicate</button><button type="button" onClick={() => { setLines((current) => current.filter((item) => item.id !== line.id)); setCostResults(null); }} className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-xs text-rose-200 hover:bg-rose-300/10" aria-label={`Remove ${line.label}`}><Trash2 size={14} aria-hidden="true" />Remove</button></div></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label><FieldLabel>Workload name</FieldLabel><input className={inputClass} maxLength={80} value={line.label} onChange={(event) => updateLine(line.id, { label: event.currentTarget.value })} /></label>
          <label><FieldLabel>Provider</FieldLabel><select className={selectClass} value={line.provider} onChange={(event) => changeProvider(line.id, event.currentTarget.value as ProviderId)}>{PROVIDERS.map((provider) => <option key={provider} value={provider}>{PROVIDER_LABELS[provider]}</option>)}</select></label>
          <label><FieldLabel>Model</FieldLabel><select className={selectClass} value={line.modelId} onChange={(event) => updateLine(line.id, { modelId: event.currentTarget.value })}>{modelsForProvider(line.provider).map((model) => <option key={model.id} value={model.id}>{model.name} - {MODEL_TIER_LABELS[model.tier]}{!modelHasTokenPrices(model.id) ? " - price unavailable" : ""}</option>)}</select></label>
          <label><FieldLabel>Requests per month</FieldLabel><input className={inputClass} type="number" min="0" max="100000000" step="1" value={line.requestsPerMonth ?? ""} onChange={(event) => updateLine(line.id, { requestsPerMonth: parseNumber(event.currentTarget.value) })} placeholder="Required" /></label>
          <label><FieldLabel>Average input tokens / request</FieldLabel><input className={inputClass} type="number" min="0" max="1000000" step="1" value={line.avgInputTokens ?? ""} onChange={(event) => updateLine(line.id, { avgInputTokens: parseNumber(event.currentTarget.value) })} placeholder="Required - enter your estimate" /></label>
          <label><FieldLabel>Average output tokens / request</FieldLabel><input className={inputClass} type="number" min="0" max="1000000" step="1" value={line.avgOutputTokens ?? ""} onChange={(event) => updateLine(line.id, { avgOutputTokens: parseNumber(event.currentTarget.value) })} placeholder="Required - enter your estimate" /></label>
          <label><FieldLabel>Task type</FieldLabel><select className={selectClass} value={line.taskType} onChange={(event) => updateLine(line.id, { taskType: event.currentTarget.value as WorkloadDraft["taskType"] })}>{TASK_TYPES.map((task) => <option key={task} value={task}>{TASK_LABELS[task]}</option>)}</select></label>
          <label><FieldLabel>Quality requirement</FieldLabel><select className={selectClass} value={line.qualityRequirement} onChange={(event) => updateLine(line.id, { qualityRequirement: event.currentTarget.value as WorkloadDraft["qualityRequirement"] })}>{QUALITY_REQUIREMENTS.map((quality) => <option key={quality} value={quality}>{QUALITY_LABELS[quality]}</option>)}</select></label>
          <label><FieldLabel>Repeated-prefix percentage</FieldLabel><input className={inputClass} type="number" min="0" max="100" step="0.1" value={line.repeatedPrefixPercent ?? ""} onChange={(event) => updateLine(line.id, { repeatedPrefixPercent: parseNumber(event.currentTarget.value) })} placeholder="0-100" /></label>
          <label className="sm:col-span-2 lg:col-span-1"><FieldLabel>Requests eligible for 24-hour batch</FieldLabel><input className={inputClass} type="number" min="0" max={line.requestsPerMonth ?? 100000000} step="1" value={line.batchEligibleRequests ?? ""} onChange={(event) => updateLine(line.id, { batchEligibleRequests: parseNumber(event.currentTarget.value) })} placeholder="0 if none" /></label>
        </div>
      </article>)}</div>
      {lines.length === 0 && <div className="mt-5 rounded-xl border border-dashed border-white/15 p-8 text-center text-sm text-slate-400">No workload lines yet. Add one to continue.</div>}
      <div className="mt-5 flex flex-wrap items-center gap-3"><button type="button" onClick={validateManualInputs} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-slate-100 px-4 text-sm font-semibold text-slate-950 hover:bg-white"><Check size={16} aria-hidden="true" />Analyze LLM costs</button><p className="text-xs text-slate-500">Calculations run locally from the published pricing catalog.</p></div>
      {costResults && <section aria-label="Cost analysis results" className="mt-6 space-y-4 rounded-xl border border-violet-300/20 bg-violet-300/[0.04] p-4 sm:p-5"><div><h3 className="text-lg font-semibold">Monthly cost analysis</h3><p className="mt-1 text-xs leading-5 text-slate-400">Deterministic estimates from {costResults[0]?.assumptions.pricingVersion} pricing. Prices are USD per 1M tokens.</p></div>{costResults.map((result) => <article key={result.workloadId} className="rounded-lg border border-white/10 bg-[#0b101d]/80 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h4 className="font-semibold">{result.workloadName}</h4><p className="mt-1 text-xs text-slate-400">{TASK_LABELS[result.taskType]} Â· {QUALITY_LABELS[result.qualityRequirement]}</p></div><p className="text-xs text-slate-400">{result.savingsPercent === null ? "Savings unavailable" : `${result.savingsPercent.toFixed(1)}% estimated savings`}</p></div><div className="mt-4 grid gap-3 sm:grid-cols-3"><div><small className="text-xs text-slate-500">Original / month</small><p className="font-semibold">{usd(result.originalCostUsd)}</p></div><div><small className="text-xs text-slate-500">Optimized / month</small><p className="font-semibold">{usd(result.optimizedCostUsd)}</p></div><div><small className="text-xs text-slate-500">Estimated annual savings</small><p className="font-semibold">{usd(result.annualSavingsUsd)}</p></div></div><details className="mt-4 border-t border-white/10 pt-3"><summary className="cursor-pointer text-xs font-medium text-violet-200">Compare each scenario with the original</summary><ul className="mt-2 grid gap-2 text-xs sm:grid-cols-2">{Object.values(result.scenarios).map((stage) => <li key={stage.name} className="flex justify-between gap-3"><span>{stage.name}</span><span className="text-right">{usd(stage.monthlyCostUsd)}<br /><span className="text-slate-500">{stage.savingsVsBaselineUsd === null ? "Baseline comparison unavailable" : `${usd(stage.savingsVsBaselineUsd)} saved vs original`}</span></span></li>)}</ul></details>{result.recommendedBaseModel && <div className="mt-4 border-t border-white/10 pt-3"><p className="text-sm">Recommended base: <strong>{result.recommendedBaseModel.modelName}</strong> <span className="text-xs text-slate-400">({result.recommendedBaseModel.qualityTier})</span></p><p className="mt-1 text-xs leading-5 text-slate-400">{result.recommendedBaseModel.tradeoff}</p><details className="mt-3"><summary className="cursor-pointer text-xs font-medium text-violet-200">Eligible models and price trade-offs</summary><ol className="mt-2 list-inside list-decimal space-y-1 text-xs text-slate-300">{result.recommendations.map((candidate) => <li key={candidate.modelId}><strong>{candidate.modelName}</strong> â€” {usd(candidate.standardMonthlyCostUsd)} per month at {usd(candidate.inputUsdPerMillion)}/{usd(candidate.outputUsdPerMillion)} per 1M input/output tokens; {candidate.qualityTier}. {candidate.tradeoff}</li>)}</ol></details></div>}<div className="mt-4 border-t border-white/10 pt-3"><h5 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Savings by pipeline step</h5><ul className="mt-2 grid gap-1 text-xs text-slate-300 sm:grid-cols-2">{Object.entries(result.levers).map(([name, lever]) => <li key={name} className="flex justify-between gap-3"><span>{name.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)}</span><span>{lever.status === "unavailable" ? "Unavailable" : usd(lever.savingsUsd)}</span></li>)}</ul><p className="mt-3 text-xs leading-5 text-slate-500">Routing assumes {Math.round(result.assumptions.easyRequestShare * 100)}% of remaining non-batch requests are easy. It is not measured traffic. Cache write and refresh costs are excluded. Meterline capacity uses an assumed {result.assumptions.committedCapacityDiscountPercent}% discount.</p>{result.unavailableReasons.length > 0 && <ul className="mt-2 list-disc pl-4 text-xs text-amber-200">{result.unavailableReasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>}</div></article>)}</section>}
      {validationMessages.length > 0 && <ul role="alert" className="mt-4 space-y-1 rounded-lg border border-rose-300/20 bg-rose-300/[0.06] p-3 text-sm text-rose-100">{validationMessages.map((message) => <li key={message}>{message}</li>)}</ul>}
      {savedMessage && <p role="status" className="mt-4 text-sm text-emerald-200">{savedMessage}</p>}
      <p className="mt-4 border-t border-white/10 pt-4 text-xs leading-5 text-slate-500">Only workload field values and names are stored in this browser. Cost analysis runs locally and results are not stored. The free-text AI description is not saved. No email field or public report is part of this workflow.</p>
    </section>
  </div>;
}
