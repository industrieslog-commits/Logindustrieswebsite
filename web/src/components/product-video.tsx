"use client";

import { useState } from "react";
import { Play } from "lucide-react";

// Shows the YouTube thumbnail first and loads the player only when tapped, so the page stays fast.
export function ProductVideo({ videoId, name }: { videoId: string; name: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <section aria-labelledby="product-video-heading" className="mt-14 border-t border-blue-100 pt-10 sm:mt-16 sm:pt-12">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-800">See it in action</p>
      <h2 id="product-video-heading" className="mt-2 text-2xl font-black text-[#102b43] sm:text-3xl">Product video</h2>
      <div className="relative mt-6 aspect-video w-full max-w-4xl overflow-hidden rounded-2xl border border-blue-100 bg-slate-900 shadow-sm">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
            title={`${name} video`}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${name} video`} className="group absolute inset-0 block h-full w-full focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-blue-300">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-90 transition group-hover:opacity-100" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-white/95 text-[#102b43] shadow-lg transition group-hover:scale-105">
                <Play className="ml-1 h-7 w-7 fill-current" />
              </span>
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
