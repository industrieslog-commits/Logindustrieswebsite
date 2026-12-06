"use client";

import { AddToCartButton } from "@/components/add-to-cart-button";
import { BuyNowButton } from "@/components/buy-now-button";
import type { Product } from "@/lib/mock-data";

// Phone-only bar pinned to the bottom of the product page.
export function StickyBuyBar({ product }: { product: Product }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-6px_18px_-12px_rgba(15,23,42,0.5)] lg:hidden">
      <div className="mx-auto grid max-w-xl grid-cols-2 gap-2">
        <AddToCartButton product={product} />
        <BuyNowButton product={product} />
      </div>
    </div>
  );
}
