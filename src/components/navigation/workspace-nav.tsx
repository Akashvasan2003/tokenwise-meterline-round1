import Link from "next/link";
import { ArrowLeft, Boxes, LayoutDashboard, Sparkles, WandSparkles } from "lucide-react";

const items = [
  { href: "/app/dashboard", label: "Overview", Icon: LayoutDashboard },
  { href: "/app/workloads/new", label: "Analyze workloads", Icon: WandSparkles },
  { href: "/app/models", label: "Model catalog", Icon: Boxes },
  { href: "/app/optimizations", label: "How optimization works", Icon: Sparkles },
];

export function WorkspaceNav({ active }: { active: string }) {
  return (
    <nav aria-label="Workspace navigation" className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
      <Link href="/" className="mr-auto inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-white hover:bg-white/5">
        <ArrowLeft size={16} aria-hidden="true" /> TokenWise
      </Link>
      {items.map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={label === active ? "page" : undefined}
          className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${label === active ? "bg-violet-500/20 text-violet-100" : "text-slate-300 hover:bg-white/5 hover:text-white"}`}>
          <Icon size={16} aria-hidden="true" />{label}
        </Link>
      ))}
    </nav>
  );
}
