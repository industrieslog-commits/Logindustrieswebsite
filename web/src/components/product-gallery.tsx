"use client";

import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { ProductPhoto } from "@/components/product-photo";

// Thumbnails run down the left on larger screens and along the bottom on phones.
export function ProductGallery({ images, name, badge }: { images: string[]; name: string; badge?: ReactNode }) {
  const gallery = images.length ? images : [""];
  const [selected, setSelected] = useState(0);
  const step = (direction: -1 | 1) => setSelected((current) => (current + direction + gallery.length) % gallery.length);

  return (
    <div className="flex flex-col gap-3 sm:flex-row-reverse sm:gap-4">
      <div className="group relative min-w-0 flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
        <ProductPhoto
          src={gallery[selected]}
          alt={name}
          width={1000}
          height={1000}
          className="aspect-square w-full object-contain"
        />
        {badge && <div className="absolute left-3 top-3">{badge}</div>}
        {gallery.length > 1 && (
          <>
            <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className="absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-slate-700 opacity-100 shadow-md transition hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" aria-label="Next photo" onClick={() => step(1)} className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-slate-700 opacity-100 shadow-md transition hover:bg-white sm:opacity-0 sm:group-hover:opacity-100"><ChevronRight className="h-5 w-5" /></button>
          </>
        )}
      </div>
      {gallery.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto sm:w-[68px] sm:shrink-0 sm:flex-col sm:overflow-x-hidden">
          {gallery.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              aria-label={`Show product photo ${index + 1}`}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-slate-50 transition ${selected === index ? "border-[#102b43] shadow-[0_0_0_2px_rgba(16,43,67,0.15)]" : "border-slate-200 hover:border-slate-400"}`}
            >
              <ProductPhoto src={image} alt="" width={64} height={64} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
