"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

import { ProductPhoto } from "@/components/product-photo";
import type { Product } from "@/lib/mock-data";

const AddonContext = createContext<{ withAddon: boolean; setWithAddon: (value: boolean) => void }>({ withAddon: false, setWithAddon: () => {} });

export const useAddonChoice = () => useContext(AddonContext);

export function AddonProvider({ children }: { children: ReactNode }) {
  const [withAddon, setWithAddon] = useState(false);
  return <AddonContext.Provider value={{ withAddon, setWithAddon }}>{children}</AddonContext.Provider>;
}

const rupees = (value: number) => `₹${value.toLocaleString("en-IN")}`;

export function ProductPrice({ product }: { product: Product }) {
  const { withAddon } = useAddonChoice();
  const extra = withAddon ? product.addon?.price ?? 0 : 0;
  if (product.price == null) return <div className="rounded-2xl border border-slate-200 bg-slate-50/70 px-5 py-4 text-2xl font-bold text-blue-900">Price on request</div>;
  const price = product.price + extra;
  const original = product.originalPrice != null ? product.originalPrice + extra : null;
  const discount = original != null && original > price ? Math.round((1 - price / original) * 100) : 0;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-slate-200 bg-slate-50/70 px-5 py-4">
      <span className="text-3xl font-bold tracking-tight text-[#102b43]">{rupees(price)}</span>
      {original != null && original > price && <span className="text-lg text-slate-400 line-through">{rupees(original)}</span>}
      {discount > 0 && <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">Save {discount}%</span>}
    </div>
  );
}

export function AddonOptions({ product }: { product: Product }) {
  const { withAddon, setWithAddon } = useAddonChoice();
  const { addon, price } = product;
  if (!addon) return null;
  const options = [
    { value: false, label: `Without ${addon.name}`, note: price != null ? rupees(price) : "" },
    { value: true, label: `With ${addon.name}`, note: price != null ? `${rupees(price + addon.price)} (+${rupees(addon.price)})` : "" },
  ];
  return (
    <fieldset className="mt-6">
      <legend className="text-sm font-semibold text-slate-800">Choose an option</legend>
      {(addon.image || addon.description) && (
        <div className="mt-2 flex gap-3 rounded-xl border border-blue-100 bg-blue-50/50 p-3">
          {addon.image && <ProductPhoto src={addon.image} alt={addon.name} width={160} height={160} className="h-20 w-20 shrink-0 rounded-lg border border-blue-100 bg-white object-contain p-1" />}
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-blue-800">Optional add-on</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-900">{addon.name} <span className="font-normal text-slate-500">· +{rupees(addon.price)}</span></p>
            {addon.description && <p className="mt-1 whitespace-pre-line text-xs leading-5 text-slate-600">{addon.description}</p>}
          </div>
        </div>
      )}
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label key={String(option.value)} className={`cursor-pointer rounded-xl border p-3 text-sm transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-blue-700 ${withAddon === option.value ? "border-[#102b43] bg-blue-50" : "border-slate-200 bg-white hover:border-blue-300"}`}>
            <input type="radio" name="addon" checked={withAddon === option.value} onChange={() => setWithAddon(option.value)} className="sr-only" />
            <span className="block font-semibold text-slate-900">{option.label}</span>
            <span className="mt-0.5 block text-xs text-slate-500">{option.note}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
