"use client";

import { useState } from "react";
import Image from "next/image";

type ProductPhotoProps = {
  src?: string | null;
  alt: string;
  width: number;
  height: number;
  className?: string;
  onLoad?: (event: React.SyntheticEvent<HTMLImageElement>) => void;
};

// Only addresses next.config.ts allows can go through Next's resizer; any other
// address is shown as-is so a pasted external link still works.
function canOptimize(src: string) {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && url.hostname === "kjsajbdkafuvqylpziii.supabase.co" && url.pathname.startsWith("/storage/v1/object/public/");
  } catch {
    return false;
  }
}

export function ProductPhoto({ src, alt, width, height, className = "", onLoad }: ProductPhotoProps) {
  // Remember which source failed, so a new src gets a fresh attempt without an effect.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;

  if (!src || failed) return <div aria-label={`${alt} image unavailable`} className={`bg-slate-200 ${className}`} role="img" />;

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      unoptimized={!canOptimize(src)}
      onLoad={onLoad}
      onError={() => setFailedSrc(src ?? null)}
      className={className}
    />
  );
}
