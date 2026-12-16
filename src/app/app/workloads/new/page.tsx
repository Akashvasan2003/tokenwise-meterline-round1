import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import WorkloadIntake from "@/components/workloads/workload-intake";

export default function NewWorkloadPage() {
  const bookingUrl = (() => { try { const url = process.env.METERLINE_BOOKING_URL ? new URL(process.env.METERLINE_BOOKING_URL) : null; return url && (url.protocol === "https:" || url.protocol === "http:") ? url.toString() : undefined; } catch { return undefined; } })();
  return (
    <main className="min-h-screen bg-[#080b14] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/app/dashboard" className="mb-7 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
          <ArrowLeft size={16} aria-hidden="true" /> Back to workspace
        </Link>
        <div className="mb-8 max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Workload intake</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Describe what your team runs.</h1>
          <p className="mt-3 text-sm leading-6 text-slate-400">Add workloads manually or use AI to draft them from a plain-English description. Review every extracted value before adding it. Analysis runs locally after you validate your inputs.</p>
        </div>
        <WorkloadIntake bookingUrl={bookingUrl} />
      </div>
    </main>
  );
}
