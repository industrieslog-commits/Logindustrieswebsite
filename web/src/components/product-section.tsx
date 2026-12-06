import type { ReactNode } from "react";

// A titled block on the product page: a serif heading with the content under it.
export function ProductSection({ title, id, action, children }: { title: string; id?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-label={title} className="mt-14 scroll-mt-24 sm:mt-16">
      <div className="mb-5 flex items-end justify-between gap-3">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
