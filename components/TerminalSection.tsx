"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import RevealHeading from "./RevealHeading";
import Terminal from "./Terminal";

export default function TerminalSection() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // reduced motion: skip entrance animations, content renders in place
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".term-window",
        { y: 60, opacity: 0, scale: 0.985 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: ".term-window", start: "top 88%" },
        }
      );

      gsap.fromTo(
        ".term-side",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: ".term-window", start: "top 85%" },
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="relative py-28 sm:py-36">
      <div className="absolute inset-x-0 top-0 hairline" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_50%_45%_at_30%_50%,rgba(34,211,238,0.07),transparent_65%)]" />

      <div className="container-x">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="section-label mb-6">
              <span className="h-px w-8 bg-ember/60" />
              Playground
            </span>
            <RevealHeading
              text="Don't read my résumé. Query it."
              className="heading-lg max-w-[620px]"
              highlightFrom={3}
            />
          </div>
          <p className="max-w-[280px] pb-2 text-[13px] leading-relaxed text-mist">
            A real shell, running entirely in your browser. No server round-trips
            — just the fastest way to find out what I actually know.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:gap-8">
          {/* the terminal */}
          <div className="term-window">
            <Terminal />
          </div>

          {/* cheat sheet */}
          <aside className="space-y-3">
            <div className="term-side card">
              <div className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-white/30">
                Keyboard
              </div>
              <ul className="mt-4 space-y-2.5">
                {[
                  ["Tab", "Autocomplete a command"],
                  ["↑ ↓", "Walk through history"],
                  ["Ctrl + L", "Clear the screen"],
                  ["Enter", "Execute"],
                ].map(([key, desc]) => (
                  <li key={key} className="flex items-center gap-3">
                    <kbd className="min-w-[58px] rounded-md border border-white/[0.12] bg-white/[0.05] px-2 py-1 text-center font-mono text-[10.5px] text-white/70">
                      {key}
                    </kbd>
                    <span className="text-[12px] text-white/45">{desc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="term-side card">
              <div className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-white/30">
                Four commands worth trying
              </div>
              <ul className="mt-4 space-y-2">
                {[
                  ["projects", "what I've built and shipped"],
                  ["expertise", "depth, not just a list of tools"],
                  ["theme matrix", "changes the accent live"],
                  ["sudo hire-me", "you'll want to see this"],
                ].map(([cmd, why]) => (
                  <li key={cmd} className="flex flex-wrap items-baseline gap-x-2">
                    <code className="font-mono text-[11.5px] text-cyan-300">{cmd}</code>
                    <span className="font-mono text-[10px] text-white/30">— {why}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="term-side card card-glow">
              <p className="text-[12.5px] leading-relaxed text-white/55">
                Built with a typed command registry, Tab-completion and history
                — because a portfolio should be inspectable.
              </p>
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-white/25">
                ~1.5 kB gzipped · zero dependencies
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
