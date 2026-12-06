"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Minus, Plus, ShoppingCart, Zap } from "lucide-react";

import { useAddonChoice } from "@/components/addon-choice";
import { addCartItem, getCartSnapshot, parseCart } from "@/lib/cart-store";
import { unavailableLabel } from "@/lib/availability";
import type { Product } from "@/lib/mock-data";

// Quantity stepper with "Add to Cart" and "Buy Now", as on the product page of an online store.
export function PurchaseActions({ product }: { product: Product }) {
  const router = useRouter();
  const choice = useAddonChoice();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [limitHit, setLimitHit] = useState(false);
  const unavailable = unavailableLabel(product);
  const withAddon = Boolean(product.addon) && choice.withAddon;
  const maxQuantity = Math.min(product.stock ?? 99, 99);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 2000);
    return () => window.clearTimeout(timer);
  }, [added]);

  function inCart() {
    return parseCart(getCartSnapshot()).filter((line) => line.productId === String(product.id)).reduce((sum, line) => sum + line.quantity, 0);
  }

  // Returns false when the cart already holds all the stock there is.
  function put() {
    if (product.stock != null && inCart() + quantity > product.stock) {
      setLimitHit(true);
      return false;
    }
    setLimitHit(false);
    addCartItem(product.id, withAddon, quantity);
    return true;
  }

  return (
    <div>
      <div className="flex flex-wrap items-stretch gap-3">
        <div className="inline-flex h-12 items-center rounded-xl border border-slate-300 bg-white" role="group" aria-label="Quantity">
          <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((current) => current - 1)} className="grid h-full w-11 place-items-center text-slate-600 transition hover:text-slate-950 disabled:opacity-30"><Minus className="h-4 w-4" /></button>
          <span aria-live="polite" className="min-w-8 text-center text-base font-semibold text-slate-900">{quantity}</span>
          <button type="button" aria-label="Increase quantity" disabled={quantity >= maxQuantity} onClick={() => setQuantity((current) => current + 1)} className="grid h-full w-11 place-items-center text-slate-600 transition hover:text-slate-950 disabled:opacity-30"><Plus className="h-4 w-4" /></button>
        </div>
        <button
          type="button"
          disabled={unavailable !== null}
          onClick={() => { if (put()) setAdded(true); }}
          className={`inline-flex h-12 min-w-[150px] flex-1 items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold text-white shadow-sm transition active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none ${added ? "bg-emerald-700" : "bg-[#102b43] hover:bg-blue-900"}`}
        >
          {added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
          {unavailable ?? (added ? "Added" : "Add to Cart")}
        </button>
        <button
          type="button"
          disabled={unavailable !== null}
          onClick={() => { if (put()) router.push("/cart"); }}
          className="inline-flex h-12 min-w-[130px] flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#102b43] bg-white px-5 text-base font-semibold text-[#102b43] transition hover:bg-blue-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 disabled:hover:bg-white"
        >
          <Zap className="h-4 w-4" />Buy Now
        </button>
      </div>
      {limitHit && <p role="alert" className="mt-2 text-sm font-medium text-amber-700">Only {product.stock} in stock. You already have the maximum in your cart.</p>}
    </div>
  );
}
