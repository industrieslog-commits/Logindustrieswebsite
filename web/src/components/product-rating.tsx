"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";

import { getApiBaseUrl } from "@/lib/api-url";

// Five stars with the review count. Shows "No reviews yet" until the first approved review.
export function ProductRating({ slug }: { slug: string }) {
  const [summary, setSummary] = useState<{ average: number; count: number } | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`${getApiBaseUrl()}/api/products/${encodeURIComponent(slug)}/reviews`)
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => {
        const items: { rating: number }[] = Array.isArray(body?.items) ? body.items : [];
        if (active && items.length) setSummary({ average: items.reduce((sum, item) => sum + item.rating, 0) / items.length, count: items.length });
      })
      .catch(() => {});
    return () => { active = false; };
  }, [slug]);

  const rounded = Math.round(summary?.average ?? 0);
  return (
    <a href="#reviews" className="inline-flex items-center gap-2 text-sm text-slate-500">
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => <Star key={index} className={`h-4 w-4 ${index < rounded ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}`} />)}
      </span>
      {summary ? <span><span className="font-semibold text-slate-800">{summary.average.toFixed(1)}</span> · {summary.count} review{summary.count === 1 ? "" : "s"}</span> : <span>No reviews yet</span>}
    </a>
  );
}
