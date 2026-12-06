"use client";

import { useEffect, useState, type FormEvent } from "react";
import { MapPin } from "lucide-react";

import { getApiBaseUrl } from "@/lib/api-url";

// "Check delivery" box: compares the PIN with the areas the store delivers to.
export function DeliveryCheck() {
  const [prefixes, setPrefixes] = useState<string[]>([]);
  const [pin, setPin] = useState("");
  const [result, setResult] = useState<"ok" | "no" | "invalid" | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`${getApiBaseUrl()}/api/store-config`)
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => { if (active && Array.isArray(body?.servicePinPrefixes)) setPrefixes(body.servicePinPrefixes); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  function check(event: FormEvent) {
    event.preventDefault();
    if (!/^[1-9][0-9]{5}$/.test(pin)) return setResult("invalid");
    setResult(!prefixes.length || prefixes.some((prefix) => pin.startsWith(prefix)) ? "ok" : "no");
  }

  return (
    <div className="grid gap-2 sm:grid-cols-[110px_1fr] sm:gap-4">
      <p className="text-sm font-medium text-slate-500">Delivery</p>
      <div>
        <form onSubmit={check} className="flex max-w-sm items-center gap-2 border-b-2 border-blue-700 pb-1">
          <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-blue-700" />
          <label htmlFor="delivery-pin" className="sr-only">Enter delivery PIN code</label>
          <input id="delivery-pin" inputMode="numeric" maxLength={6} value={pin} onChange={(event) => { setPin(event.target.value.replace(/\D/g, "")); setResult(null); }} placeholder="Enter delivery PIN code" className="min-w-0 flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-slate-400" />
          <button type="submit" className="text-sm font-bold text-blue-700 hover:text-blue-900">Check</button>
        </form>
        {result === "ok" && <p role="status" className="mt-2 text-sm font-semibold text-emerald-700">Home delivery is available to {pin}. Our team will call to confirm.</p>}
        {result === "no" && <p role="status" className="mt-2 text-sm font-semibold text-rose-700">We do not deliver to {pin} yet. Call +91 99102 52510 and we will try to help.</p>}
        {result === "invalid" && <p role="status" className="mt-2 text-sm font-semibold text-rose-700">Enter a valid 6-digit PIN code.</p>}
        {result === null && <p className="mt-2 text-xs text-slate-500">Free or paid delivery is shown at checkout.</p>}
      </div>
    </div>
  );
}
