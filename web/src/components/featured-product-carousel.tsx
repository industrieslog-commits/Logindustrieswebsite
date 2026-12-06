"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

import { ProductPhoto } from "@/components/product-photo";
import type { Product } from "@/lib/mock-data";

export function FeaturedProductCarousel({ products }: { products: Product[] }) {
  const slides = products.filter((product) => product.image || product.images?.length).slice(0, 8);
  const count = slides.length;
  const trackRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const touchingRef = useRef(false);

  const goTo = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    indexRef.current = index;
    track.scrollTo({ left: index * track.clientWidth, behavior: "smooth" });
  }, []);

  // Keeps running on its own, forever: the last slide is followed by a copy of the first,
  // then the track silently jumps back to the real first slide.
  useEffect(() => {
    if (count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (!touchingRef.current) goTo(indexRef.current + 1);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [count, goTo]);

  const settleTimer = useRef<number | undefined>(undefined);
  function handleScroll() {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    const index = Math.round(track.scrollLeft / track.clientWidth);
    indexRef.current = index;
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => {
      if (index >= count) {
        track.scrollTo({ left: 0, behavior: "instant" });
        indexRef.current = 0;
      }
    }, 120);
  }

  if (slides.length === 0) {
    return <div aria-label="Product images unavailable" role="img" className="absolute inset-0 bg-blue-100" />;
  }

  return (
    <div
      className="absolute inset-0 overflow-hidden bg-slate-200"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured products"
      onTouchStart={() => { touchingRef.current = true; }}
      onTouchEnd={() => { touchingRef.current = false; }}
      onTouchCancel={() => { touchingRef.current = false; }}
    >
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {(count > 1 ? [...slides, slides[0]] : slides).map((product, index) => {
          const image = product.images?.[0] || product.image;
          return (
            <Link
              key={`${product.id}-${index}`}
              href={`/product/${product.slug}`}
              aria-roledescription="slide"
              aria-hidden={index === count}
              tabIndex={index === count ? -1 : undefined}
              aria-label={`${(index % count) + 1} of ${count}: ${product.name}`}
              className="relative block h-full w-full shrink-0 snap-center overflow-hidden"
            >
              <SlidePhoto src={image} alt={product.name} />
            </Link>
          );
        })}
      </div>

    </div>
  );
}

// Landscape photos fill the whole panel. Tall or square ones are shown whole,
// with a soft blurred copy behind them so no empty bars appear.
function SlidePhoto({ src, alt }: { src: string; alt: string }) {
  const [ratio, setRatio] = useState<number | null>(null);
  const fills = ratio === null || ratio >= 1.2;

  return (
    <>
      {!fills && (
        <ProductPhoto src={src} alt="" width={600} height={600} className="absolute inset-0 h-full w-full scale-125 object-cover blur-2xl" />
      )}
      <ProductPhoto
        src={src}
        alt={alt}
        width={1200}
        height={900}
        onLoad={(event) => setRatio(event.currentTarget.naturalWidth / event.currentTarget.naturalHeight)}
        className={`absolute inset-0 h-full w-full ${fills ? "object-cover" : "object-contain"}`}
      />
    </>
  );
}
