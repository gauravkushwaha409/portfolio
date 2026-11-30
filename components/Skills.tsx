"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { skillGroups } from "@/data/site";
import RevealHeading from "./RevealHeading";

const icons: Record<string, React.ReactNode> = {
  layers: (
    <path d="M12 2L2 7l10 5 10-5-10-5zM2 12l10 5 10-5M2 17l10 5 10-5" />
  ),
  server: (
    <>
      <rect x="2" y="3" width="20" height="7" rx="2" />
      <rect x="2" y="14" width="20" height="7" rx="2" />
      <path d="M6 6.5h.01M6 17.5h.01" />
    </>
  ),
  cloud: (
    <path d="M17.5 19a4.5 4.5 0 0 0 .4-8.98 6 6 0 0 0-11.65-1.8A4.5 4.5 0 0 0 6.5 19h11z" />
  ),
};

export default function Skills() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // reduced motion: skip entrance animations, content renders in place
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".skill-card").forEach((card, ci) => {
        gsap.fromTo(
          card,
          { y: 56, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            delay: ci * 0.08,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 88%" },
          }
        );

        card.querySelectorAll<HTMLElement>(".skill-bar-fill").forEach((bar) => {
          gsap.fromTo(
            bar,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 1.3,
              ease: "power3.inOut",
              scrollTrigger: { trigger: card, start: "top 80%" },
            }
          );
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="relative py-28 sm:py-36">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_45%_40%_at_20%_70%,rgba(99,102,241,0.08),transparent_60%)]" />

      <div className="container-x">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="section-label mb-6">
              <span className="h-px w-8 bg-ember/60" />
              Toolkit
            </span>
            <RevealHeading
              text="The stack I reach for daily."
              className="heading-lg max-w-[600px]"
              highlightFrom={3}
            />
          </div>
          <p className="max-w-[260px] pb-2 text-[13px] leading-relaxed text-mist">
            Deep on the TypeScript/React/Node axis, comfortable everywhere else
            — from Postgres and Linux servers to real-time and AI features.
          </p>
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {skillGroups.map((group) => (
            <div key={group.title} className="skill-card card group">
              <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-brand/15 blur-3xl transition duration-500 group-hover:bg-brand/25" />

              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-ember">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {icons[group.icon]}
                  </svg>
                </span>
                <div>
                  <h3 className="font-display text-[17px] font-semibold tracking-tight text-white">
                    {group.title}
                  </h3>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
                    {group.items.length} core skills
                  </p>
                </div>
              </div>

              <div className="mt-7 space-y-4">
                {group.items.map((item, i) => (
                  <div key={item.name}>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-[12.5px] text-white/70">{item.name}</span>
                      <span className="font-mono text-[10px] text-white/50">
                        {item.level}%
                      </span>
                    </div>
                    <div className="h-[3px] overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="skill-bar-fill h-full origin-left rounded-full"
                        style={{
                          width: `${item.level}%`,
                          background:
                            i % 3 === 0
                              ? "linear-gradient(90deg,#6366f1,#22d3ee)"
                              : i % 3 === 1
                              ? "linear-gradient(90deg,#22d3ee,#f472b6)"
                              : "linear-gradient(90deg,#f472b6,#6366f1)",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
