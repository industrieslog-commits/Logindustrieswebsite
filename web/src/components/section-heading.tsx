import { Sparkles } from "lucide-react";

// Small eyebrow, big serif title and a short line, centred.
export function SectionHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-blue-800"><Sparkles aria-hidden="true" className="h-3.5 w-3.5" />{eyebrow}</p>
      <h2 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">{title}</h2>
      {subtitle && <p className="mt-4 text-base leading-7 text-slate-600">{subtitle}</p>}
    </div>
  );
}
