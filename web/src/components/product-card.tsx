import Link from "next/link";

import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductPhoto } from "@/components/product-photo";
import { StockBadge } from "@/components/stock-badge";
import { unavailableLabel } from "@/lib/availability";
import type { Product } from "@/lib/mock-data";

export function ProductCard({ product }: { product: Product }) {
  const href = `/product/${product.slug}`;
  const discount =
    product.originalPrice != null && product.price != null && product.originalPrice > product.price
      ? Math.round((1 - product.price / product.originalPrice) * 100)
      : null;
  const unavailable = unavailableLabel(product);

  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_14px_30px_-16px_rgba(15,23,42,0.4)]">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block aspect-[5/4] overflow-hidden bg-slate-50">
        <ProductPhoto
          src={product.images?.[0] || product.image}
          alt=""
          width={640}
          height={640}
          className={`h-full w-full object-contain p-2 transition duration-500 group-hover:scale-105 ${unavailable ? "opacity-60" : ""}`}
        />
        {discount != null && !unavailable && <span className="absolute left-2.5 top-2.5 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">{discount}% OFF</span>}
        {unavailable && <span className="absolute left-2 top-2 rounded bg-slate-900/80 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">{unavailable}</span>}
      </Link>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <span className="truncate text-xs text-slate-500">{product.category}</span>
        <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-medium leading-5 text-slate-900">
          <Link href={href} className="after:absolute after:inset-0 hover:text-blue-800">{product.name}</Link>
        </h3>

        <div className="mt-2">
          {product.price != null ? (
            <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-base font-bold text-slate-950">₹{product.price.toLocaleString("en-IN")}</span>
              {product.originalPrice != null && product.originalPrice > product.price && <span className="text-xs text-slate-500 line-through">₹{product.originalPrice.toLocaleString("en-IN")}</span>}
                          </p>
          ) : (
            <span className="text-sm font-semibold text-blue-800">Price on request</span>
          )}
        </div>

        {!unavailable && product.stock != null && product.stock <= 5 && <StockBadge product={product} className="mt-1.5" />}

        <div className="relative z-10 mt-3 pt-1">
          {product.addon && !unavailable
            ? <Link href={href} className="inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-[#102b43] bg-white px-4 text-sm font-semibold text-[#102b43] transition hover:bg-blue-50">Choose options</Link>
            : <AddToCartButton product={product} compact />}
        </div>
      </div>
    </article>
  );
}
