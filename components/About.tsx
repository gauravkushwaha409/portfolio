"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { about, profile } from "@/data/site";
import RevealHeading from "./RevealHeading";
import ThreeCanvas from "./three/ThreeCanvas";
import { sceneConfig, type ModelKey } from "./three/registry";
import ModelChips from "./three/ModelChips";
import { useState } from "react";

export default function About() {
  const rootRef = useRef<HTMLDivElement>(null);
  const cfg = sceneConfig.about;
  const [model, setModel] = useState<ModelKey>(cfg.model);

  useEffect(() => {
    // reduced motion: skip entrance animations, content renders in place
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".about-para",
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: { trigger: ".about-copy", start: "top 78%" },
        }
      );

      gsap.fromTo(
        ".about-portrait",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: ".about-portrait", start: "top 85%" },
        }
      );

      gsap.fromTo(
        ".about-fact",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: ".about-facts", start: "top 85%" },
        }
      );

      gsap.fromTo(
        ".stat-card",
        { y: 44, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.95,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: { trigger: ".stats-grid", start: "top 85%" },
        }
      );

      // number count-up
      gsap.utils.toArray<HTMLElement>(".stat-value").forEach((el) => {
        const raw = el.dataset.value || "";
        const num = parseFloat(raw);
        if (Number.isNaN(num)) return;
        const decimals = (raw.split(".")[1] || "").length;
        // markup holds the real value (no-JS / reduced motion); count from 0 here
        el.textContent = (0).toFixed(decimals);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: num,
          duration: 1.6,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%" },
          onUpdate: () => {
            el.textContent = obj.v.toFixed(decimals);
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="relative py-28 sm:py-36">
      <div className="absolute inset-x-0 top-0 hairline" />
      <div className="container-x">
        <div className="mb-16">
          <span className="section-label">
            <span className="h-px w-8 bg-ember/60" />
            {about.kicker}
          </span>
        </div>

        <div className="grid gap-14 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
          <div className="about-copy">
            <RevealHeading
              text={about.heading}
              className="heading-lg max-w-[560px]"
              highlightFrom={3}
            />

            <div className="mt-10 space-y-6">
              {about.paragraphs.map((p, i) => (
                <p
                  key={i}
                  className="about-para max-w-[560px] text-[15px] leading-[1.85] text-mist"
                >
                  {p}
                </p>
              ))}
            </div>

            <div className="about-facts mt-10 flex flex-wrap gap-x-12 gap-y-5 border-t border-white/[0.07] pt-8">
              {about.facts.map((f) => (
                <div key={f.label} className="about-fact">
                  <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/50">
                    {f.label}
                  </div>
                  <div className="mt-1.5 text-[13px] text-white/80">{f.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* portrait / signature card */}
          <div className="relative">
            <div className="about-portrait relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.05] to-transparent p-2">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#0a0c14]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(99,102,241,0.28),transparent_62%)]" />
                <div className="absolute inset-0 bg-grid-faint [background-size:28px_28px] opacity-50" />

                {/* 3D model — swap via sceneConfig.about.model */}
                {cfg.enabled && (
                  <div className="absolute inset-x-0 bottom-[82px] top-0 z-20">
                    <ThreeCanvas
                      model={model}
                      colors={cfg.colors}
                      zoom={6.6}
                      parallax={0.55}
                      showSwitcher={false}
                      onModelChange={setModel}
                    />
                  </div>
                )}

                {/* floating badge */}
                <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/70">
                    Online
                  </span>
                </div>

                <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 rounded-xl border border-white/[0.08] bg-black/45 px-4 py-3 backdrop-blur-md">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-[13.5px] font-medium text-white">
                        {profile.name}
                      </div>
                      <div className="mt-0.5 truncate font-mono text-[9px] uppercase tracking-[0.14em] text-white/50">
                        {profile.location}
                      </div>
                    </div>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      className="text-ember"
                    >
                      <path d="M12 2l2.4 7.2H22l-6 4.6 2.3 7.2-6.3-4.5-6.3 4.5L8 13.8 2 9.2h7.6L12 2z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {cfg.enabled && cfg.showSwitcher && (
              <ModelChips model={model} onChange={setModel} />
            )}
          </div>
        </div>

        {/* stats */}
        <div className="stats-grid mt-20 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {profile.stats.map((s) => (
            <div key={s.label} className="stat-card card group">
              <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-brand/20 blur-2xl transition group-hover:bg-brand/35" />
              <div className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                <span className="stat-value" data-value={s.value}>
                  {s.value}
                </span>
                <span className="text-ember">{s.suffix}</span>
              </div>
              <p className="mt-3 text-[12px] leading-snug text-white/50">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
