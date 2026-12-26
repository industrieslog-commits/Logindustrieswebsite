import QRCode from "qrcode";
import { Smartphone } from "lucide-react";

import { ProductSection } from "@/components/product-section";

const stores = [
  { name: "App Store", label: "iPhone", url: "https://apps.apple.com/us/app/log-smartlock/id6846363843" },
  { name: "Google Play", label: "Android", url: "https://play.google.com/store/apps/details?id=com.logindustries.smartlock" },
] as const;

// Server component: the QR codes are drawn at build time, so nothing extra loads in the browser.
export async function SmartlockApp() {
  const codes = await Promise.all(stores.map(async (store) => ({
    ...store,
    svg: await QRCode.toString(store.url, { type: "svg", margin: 1, width: 144, errorCorrectionLevel: "M" }),
  })));

  return (
    <ProductSection title="Control it from the LOG smartlock app">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <p className="flex items-start gap-3 text-sm leading-6 text-slate-600">
          <Smartphone aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-blue-800" />
          <span>Lock and unlock from your phone, add your lock over Bluetooth and Wi-Fi, and see its status. Download the free app on your phone.</span>
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 sm:max-w-xl">
          {codes.map((store) => (
            <div key={store.name} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-800">{store.label}</p>
              {/* The QR is for scanning from another screen, so it is hidden on phones, where the button below is used. */}
              <div role="img" aria-label={`QR code for the ${store.name} app page`} className="mx-auto mt-3 hidden h-36 w-36 sm:block" dangerouslySetInnerHTML={{ __html: store.svg }} />
              <a href={store.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-soft">
                Get it on {store.name}
              </a>
            </div>
          ))}
        </div>
        <p className="mt-3 hidden text-xs text-slate-500 sm:block">Scan the code with your phone camera to open the app page.</p>
      </div>
    </ProductSection>
  );
}
