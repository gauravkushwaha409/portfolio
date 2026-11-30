"use client";

import { marqueeItems } from "@/data/site";

export default function Marquee() {
  const items = [...marqueeItems, ...marqueeItems];
  return (
    <div className="relative border-y border-white/[0.06] bg-white/[0.015] py-5">
      <div className="marquee-mask overflow-hidden">
        <div className="marquee-track flex w-max items-center gap-10 whitespace-nowrap">
          {items.map((item, i) => (
            <span
              key={`${item}-${i}`}
              // the second copy only exists for the seamless loop
              aria-hidden={i >= marqueeItems.length || undefined}
              className="flex items-center gap-10 font-mono text-[12px] uppercase tracking-[0.28em] text-white/50"
            >
              {item}
              <span className="h-1 w-1 rounded-full bg-ember/50" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
