import { Headphones, PhoneCall, Truck, Wrench } from "lucide-react";

const messages = [
  { icon: Truck, text: "Home delivery available" },
  { icon: PhoneCall, text: "Every order is confirmed by a phone call" },
  { icon: Wrench, text: "Smart hardware from Raja Engineering Works, New Delhi" },
  { icon: Headphones, text: "Call or WhatsApp +91 99102 52540" },
];

// A thin strip above the header: one static line on mobile, a scrolling loop from sm up.
// The list is repeated so the loop has no gap.
export function AnnouncementBar() {
  const loop = [...messages, ...messages, ...messages, ...messages];
  return (
    <div className="marquee overflow-hidden bg-[#102b43] text-white" role="region" aria-label="Store announcements">
      <p className="px-4 py-2 text-center text-xs font-medium text-cyan-50 sm:hidden">Home delivery · Orders confirmed by phone</p>
      <div className="marquee-track hidden w-max items-center py-2 text-xs font-medium sm:flex">
        {loop.map(({ icon: Icon, text }, index) => (
          <span key={index} aria-hidden={index >= messages.length} className="flex shrink-0 items-center gap-2 px-8 text-cyan-50">
            <Icon aria-hidden="true" className="h-3.5 w-3.5 text-cyan-300" />{text}
          </span>
        ))}
      </div>
    </div>
  );
}
