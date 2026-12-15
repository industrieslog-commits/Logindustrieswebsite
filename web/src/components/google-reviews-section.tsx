"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Quote, Star, UserRound } from "lucide-react";

import { getApiBaseUrl } from "@/lib/api-url";

type StoreReview = {
  id: string;
  rating: number;
  title: string;
  body: string;
  customer_name: string;
  product_name: string;
  product_slug: string;
  created_at: string;
};

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => <Star key={index} aria-hidden="true" className={`h-4 w-4 ${index < rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />)}
    </span>
  );
}

export function GoogleReviewsSection() {
  const [reviews, setReviews] = useState<StoreReview[]>([]);
  const [summary, setSummary] = useState<{ average: number | null; count: number }>({ average: null, count: 0 });

  useEffect(() => {
    let active = true;
    fetch(`${getApiBaseUrl()}/api/reviews`)
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => {
        if (!active || !Array.isArray(body?.items)) return;
        setReviews(body.items);
        setSummary({ average: typeof body.average === "number" ? body.average : null, count: Number(body.count) || 0 });
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  // Nothing to show until at least one review has been approved.
  if (!reviews.length) return null;

  return (
    <section aria-labelledby="customer-reviews-heading" className="border-y border-blue-100 bg-surface">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-800">Trusted by our customers</p>
            <h2 id="customer-reviews-heading" className="mt-2 text-2xl font-extrabold tracking-tight text-brand sm:text-3xl">What our customers say</h2>
            <p className="mt-2 text-sm text-slate-600">Reviews from customers who received their order.</p>
          </div>
          {summary.average !== null && (
            <div className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-white px-5 py-3.5 shadow-sm">
              <span className="text-3xl font-black tracking-tight text-brand">{summary.average.toFixed(1)}</span>
              <span>
                <Stars rating={Math.round(summary.average)} />
                <span className="mt-1 block text-xs font-medium text-slate-600">{summary.count} customer {summary.count === 1 ? "review" : "reviews"}</span>
              </span>
            </div>
          )}
        </div>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <li key={review.id} className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5">
              <Quote aria-hidden="true" className="h-7 w-7 text-blue-200" />
              <div className="mt-3"><Stars rating={review.rating} /></div>
              <p className="mt-3 text-sm font-semibold text-slate-900">{review.title}</p>
              <p className="mt-1 line-clamp-4 text-sm leading-6 text-slate-700">{review.body}</p>
              {review.product_name && (
                <Link href={`/product/${review.product_slug}`} className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600 transition hover:bg-blue-50">
                  <span className="block font-bold uppercase tracking-wider text-blue-800">Product</span>
                  <span className="font-semibold text-slate-900">{review.product_name}</span>
                </Link>
              )}
              <p className="mt-auto flex items-center gap-3 border-t border-slate-100 pt-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-blue-800"><UserRound aria-hidden="true" className="h-4 w-4" /></span>
                <span>
                  <span className="block text-sm font-semibold text-slate-900">{review.customer_name}</span>
                  <span className="block text-xs text-slate-500">{new Date(review.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                </span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
