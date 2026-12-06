"use client";

import { useRouter } from "next/navigation";
import { Zap } from "lucide-react";

import { useAddonChoice } from "@/components/addon-choice";
import { addCartItem } from "@/lib/cart-store";
import { unavailableLabel } from "@/lib/availability";
import type { Product } from "@/lib/mock-data";

// Puts the product in the cart and goes straight to it.
export function BuyNowButton({ product }: { product: Product }) {
  const router = useRouter();
  const choice = useAddonChoice();
  const unavailable = unavailableLabel(product);

  return (
    <button
      type="button"
      disabled={unavailable !== null}
      onClick={() => { addCartItem(product.id, Boolean(product.addon) && choice.withAddon); router.push("/cart"); }}
      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-amber-500 bg-amber-500 px-4 text-base font-bold text-slate-950 transition hover:bg-amber-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
    >
      <Zap className="h-4 w-4" />{unavailable ?? "Buy now"}
    </button>
  );
}
