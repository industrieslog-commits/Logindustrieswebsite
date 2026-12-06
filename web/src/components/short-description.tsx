"use client";

import { useState } from "react";

// The first paragraph of the description, cut short with a "Read More" link.
export function ShortDescription({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 260;
  return (
    <div className="mt-5 text-[15px] leading-7 text-slate-600">
      <p className={`whitespace-pre-line ${long && !open ? "line-clamp-4" : ""}`}>{text}</p>
      {long && <button type="button" aria-expanded={open} onClick={() => setOpen((current) => !current)} className="mt-1 text-sm font-semibold text-blue-800 hover:underline">{open ? "Read Less" : "Read More"}</button>}
    </div>
  );
}
