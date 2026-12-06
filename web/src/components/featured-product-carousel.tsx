"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { ProductPhoto } from "@/components/product-photo";
import type { Product } from "@/lib/mock-data";

export function FeaturedProductCarousel({ products }: { products: Product[] }) {
  const slides = products.filter((product) => product.image || product.images?.length).slice(0, 8);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = (index + slides.length) % slides.length;
    track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
  }, [slides.length]);

  useEffect(() => {
    if (paused || slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => goTo(active + 1), 4500);
    return () => window.clearInterval(timer);
  }, [active, goTo, paused, slides.length]);

  function handleScroll() {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    setActive(Math.round(track.scrollLeft / track.clientWidth));
  }

  if (slides.length === 0) {
    return <div aria-label="Product images unavailable" role="img" className="h-[220px] rounded-xl bg-blue-100 sm:h-[320px]" />;
  }

  return (
    <div
      className="group/slider relative overflow-hidden rounded-lg shadow-sm"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured products"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
    >
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="category-carousel-track flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {slides.map((product, index) => {
          const image = product.images?.[0] || product.image;
          const discount = product.originalPrice != null && product.price != null && product.originalPrice > product.price
            ? Math.round((1 - product.price / product.originalPrice) * 100)
            : 0;
          return (
            <Link
              key={product.id}
              href={`/product/${product.slug}`}
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${slides.length}: ${product.name}`}
              className="relative block h-[210px] w-full shrink-0 snap-center overflow-hidden bg-slate-100 sm:h-[300px] lg:h-[360px]"
            >
              <ProductPhoto
                src={image}
                alt=""
                width={800}
                height={600}
                className="absolute inset-0 h-full w-full scale-125 object-cover opacity-70 blur-3xl"
              />
              <div className="absolute inset-0 bg-white/40" />
              <ProductPhoto
                src={image}
                alt={product.name}
                width={1000}
                height={800}
                className="absolute inset-0 h-full w-full object-contain p-3 sm:p-6"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-slate-900/70 to-transparent px-4 pb-6 pt-10 text-white sm:px-8 sm:pb-7">
                <p className="min-w-0 truncate text-sm font-semibold sm:text-lg">{product.name}</p>
                {product.price != null && (
                  <p className="flex shrink-0 items-center gap-2 text-sm font-bold sm:text-lg">
                    {discount > 0 && <span className="rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold sm:text-xs">{discount}% off</span>}
                    ₹{product.price.toLocaleString("en-IN")}
                  </p>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => goTo(active - 1)}
            className="absolute left-0 top-1/2 z-10 hidden h-20 w-9 -translate-y-1/2 place-items-center rounded-r-md bg-white/90 text-[#102b43] shadow-md transition hover:bg-white sm:grid"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => goTo(active + 1)}
            className="absolute right-0 top-1/2 z-10 hidden h-20 w-9 -translate-y-1/2 place-items-center rounded-l-md bg-white/90 text-[#102b43] shadow-md transition hover:bg-white sm:grid"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-2.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5">
            {slides.map((product, index) => (
              <button
                key={product.id}
                type="button"
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === active}
                onClick={() => goTo(index)}
                className={`h-1.5 rounded-full transition-all ${index === active ? "w-5 bg-white" : "w-1.5 bg-white/50"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
