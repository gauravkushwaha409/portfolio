"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

export default function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Skip the intro entirely for reduced motion
    if (prefersReducedMotion()) {
      root.style.display = "none";
      document.body.classList.add("site-ready");
      window.dispatchEvent(new Event("site:ready"));
      return;
    }

    document.documentElement.style.overflow = "hidden";
    const counter = { value: 0 };

    const tl = gsap.timeline({
      onComplete: () => {
        document.documentElement.style.overflow = "";
        document.body.classList.add("site-ready");
        window.dispatchEvent(new Event("site:ready"));
        root.style.display = "none";
        document.body.style.cursor = "";
      },
    });

    tl.from(wordRef.current, {
      yPercent: 120,
      duration: 0.9,
      ease: "power4.out",
    })
      .to(
        counter,
        {
          value: 100,
          duration: 1.7,
          ease: "power2.inOut",
          onUpdate: () => {
            if (counterRef.current) {
              counterRef.current.textContent = String(
                Math.round(counter.value)
              ).padStart(3, "0");
            }
            if (barRef.current) {
              barRef.current.style.transform = `scaleX(${counter.value / 100})`;
            }
          },
        },
        "-=0.4"
      )
      .to(wordRef.current, { yPercent: -120, duration: 0.5, ease: "power3.in" }, "-=0.1")
      .to(
        ".preloader-line",
        { yPercent: -100, duration: 0.9, stagger: 0.07, ease: "power4.inOut" },
        "-=0.15"
      )
      .set(root, { display: "none" });

    return () => {
      tl.kill();
      document.documentElement.style.overflow = "";
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="preloader fixed inset-0 z-[150] flex items-center justify-center"
      aria-hidden="true"
    >
      {/* without JavaScript the curtain would never lift */}
      <noscript>
        <style>{".preloader{display:none!important}"}</style>
      </noscript>
      {/* three curtain panels that wipe upward */}
      <div className="absolute inset-0 flex">
        <div className="preloader-line h-full w-1/3 bg-[#080a12]" />
        <div className="preloader-line h-full w-1/3 bg-[#06070d]" />
        <div className="preloader-line h-full w-1/3 bg-[#080a12]" />
      </div>

      <div className="relative z-10 flex w-[min(82vw,420px)] flex-col items-center gap-6">
        <div className="overflow-hidden">
          <span
            ref={wordRef}
            className="font-display text-2xl font-semibold tracking-[-0.02em] text-white/90"
          >
            Gaurav<span className="text-ember">.</span>dev
          </span>
        </div>

        <div className="h-px w-full overflow-hidden bg-white/10">
          <div
            ref={barRef}
            className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-brand via-ember to-flame"
          />
        </div>

        <div className="flex w-full items-center justify-between font-mono text-[11px] uppercase tracking-[0.25em] text-white/40">
          <span>Loading experience</span>
          <span ref={counterRef}>000</span>
        </div>
      </div>
    </div>
  );
}
