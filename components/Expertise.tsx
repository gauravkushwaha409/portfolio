"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { expertise, principles, type Expertise } from "@/data/site";
import RevealHeading from "./RevealHeading";
import ThreeCanvas from "./three/ThreeCanvas";
import { sceneConfig, type ModelKey } from "./three/registry";
import ModelChips from "./three/ModelChips";

/* ------------------------------------------------------------------ */
/*  tiny line icons per discipline                                    */
/* ------------------------------------------------------------------ */
const glyphs: Record<Expertise["glyph"], React.ReactNode> = {
  frontend: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M8 4v5" />
    </>
  ),
  backend: (
    <>
      <rect x="2.5" y="3.5" width="19" height="7" rx="2" />
      <rect x="2.5" y="13.5" width="19" height="7" rx="2" />
      <path d="M6 7h.01M6 17h.01" />
    </>
  ),
  data: (
    <>
      <ellipse cx="12" cy="5.5" rx="8" ry="3" />
      <path d="M4 5.5v13c0 1.66 3.58 3 8 3s8-1.34 8-3v-13" />
      <path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" />
    </>
  ),
  platform: (
    <path d="M17.5 19a4.5 4.5 0 0 0 .4-8.98 6 6 0 0 0-11.65-1.8A4.5 4.5 0 0 0 6.5 19h11z" />
  ),
  realtime: (
    <>
      <path d="M13 2L4.5 13.5H11L9.5 22 19 10.5h-6.5L13 2z" />
    </>
  ),
  ai: (
    <>
      <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3z" />
      <path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z" />
    </>
  ),
};

function ExpertiseCard({
  item,
  active,
  onActivate,
}: {
  item: Expertise;
  active: boolean;
  onActivate: () => void;
}) {
  return (
    <article
      className={`expertise-card group relative overflow-hidden rounded-2xl border p-6 transition-all duration-500 sm:p-7 ${
        active
          ? "border-white/[0.16] bg-[#0d1019]"
          : "border-white/[0.07] bg-panel/60 hover:border-white/[0.13]"
      }`}
      onMouseEnter={onActivate}
      onMouseMove={onActivate}
      onFocus={onActivate}
      style={
        active
          ? { boxShadow: `0 24px 70px -40px ${item.accent}` }
          : undefined
      }
    >
      {/* accent wash */}
      <div
        className={`pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl transition-opacity duration-700 ${
          active ? "opacity-100" : "opacity-40"
        }`}
        style={{ background: `${item.accent}26` }}
      />

      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors duration-500"
              style={{
                borderColor: `${item.accent}44`,
                background: `${item.accent}14`,
                color: item.accent,
              }}
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {glyphs[item.glyph]}
              </svg>
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="font-mono text-[10px] tracking-[0.2em]"
                  style={{ color: `${item.accent}cc` }}
                >
                  {item.index}
                </span>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/50">
                  {item.years}
                </span>
              </div>
              <h3 className="mt-0.5 font-display text-[19px] font-semibold tracking-tight text-white sm:text-[21px]">
                {item.title}
              </h3>
            </div>
          </div>

          <div className="text-right">
            <div className="font-display text-xl font-semibold tabular-nums" style={{ color: item.accent }}>
              {item.level}
              <span className="text-[11px] text-white/50">%</span>
            </div>
          </div>
        </div>

        <p className="mt-4 text-[13px] font-medium" style={{ color: `${item.accent}dd` }}>
          {item.tagline}
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-white/50">
          {item.summary}
        </p>

        {/* proficiency bar */}
        <div className="mt-5 h-[3px] overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="expertise-bar h-full origin-left rounded-full"
            style={{
              width: `${item.level}%`,
              background: `linear-gradient(90deg, ${item.accent}, ${item.accent}55)`,
            }}
          />
        </div>

        {/* capabilities — revealed on the active card */}
        <div
          className={`grid transition-all duration-500 ease-out ${
            active ? "mt-6 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-white/50">
              What that means in practice
            </div>
            <ul className="mt-3 space-y-2.5">
              {item.capabilities.map((c) => (
                <li key={c} className="flex gap-2.5 text-[12.5px] leading-relaxed text-white/60">
                  <svg
                    className="mt-[3px] h-3.5 w-3.5 shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke={item.accent}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12l5 5L20 7" />
                  </svg>
                  <span>{c}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 font-mono text-[9.5px] uppercase tracking-[0.22em] text-white/50">
              Toolbox
            </div>
            <div className="mt-3 space-y-1.5">
              {item.stack.map((s) => (
                <div
                  key={s.name}
                  className="flex flex-wrap items-baseline gap-x-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2"
                >
                  <span className="text-[12px] font-medium text-white/80">{s.name}</span>
                  <span className="font-mono text-[10px] text-white/50">— {s.note}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onActivate}
          className="mt-4 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.2em] text-white/50 transition-colors hover:text-white/60 lg:hidden"
        >
          {active ? "Collapse" : "See details"}
          <span className={`transition-transform duration-300 ${active ? "rotate-180" : ""}`}>
            ↓
          </span>
        </button>
      </div>
    </article>
  );
}

export default function Expertise() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string>(expertise[0].id);
  const cfg = sceneConfig.expertise;
  const [model, setModel] = useState<ModelKey>(cfg.model);

  useEffect(() => {
    // reduced motion: skip entrance animations, content renders in place
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".expertise-card").forEach((card, i) => {
        gsap.fromTo(
          card,
          { y: 52, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.95,
            delay: (i % 2) * 0.08,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 90%" },
          }
        );

        const bar = card.querySelector(".expertise-bar");
        if (bar) {
          gsap.fromTo(
            bar,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 1.4,
              ease: "power3.inOut",
              scrollTrigger: { trigger: card, start: "top 85%" },
            }
          );
        }
      });

      gsap.fromTo(
        ".principle-item",
        { y: 34, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: { trigger: ".principles-grid", start: "top 88%" },
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const current = expertise.find((e) => e.id === active) ?? expertise[0];

  return (
    <div ref={rootRef} className="relative overflow-hidden py-28 sm:py-36">
      {/* 3D backdrop */}
      {cfg.enabled && (
        <div className="absolute inset-0 -z-10 opacity-45">
          <div className="absolute right-[-14%] top-[-6%] h-[680px] w-[680px] lg:right-[0%]">
            <ThreeCanvas
              model={model}
              colors={cfg.colors}
              zoom={8.2}
              parallax={0.5}
              showSwitcher={false}
            />
          </div>
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,#05060a_0%,rgba(5,6,10,0.9)_28%,rgba(5,6,10,0.95)_55%,#05060a_100%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_45%_at_50%_55%,transparent_0%,rgba(5,6,10,0.75)_100%)]" />

      <div className="container-x">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="section-label mb-6">
              <span className="h-px w-8 bg-ember/60" />
              Expertise
            </span>
            <RevealHeading
              text="What I'm genuinely deep in."
              className="heading-lg max-w-[640px]"
              highlightFrom={4}
            />
          </div>
          <div className="pb-2">
            <p className="max-w-[300px] text-[13px] leading-relaxed text-mist">
              Six disciplines, each backed by shipped work — not just tools I&apos;ve
              read about. Hover a card to see the specifics.
            </p>
            {cfg.enabled && cfg.showSwitcher && (
              <ModelChips
                model={model}
                onChange={setModel}
                label="Backdrop model"
                className="mt-4 w-fit"
              />
            )}
          </div>
        </div>

        {/* active summary strip */}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-5 py-3.5 backdrop-blur">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-white/50">
            Now viewing
          </span>
          <span className="text-[13px] font-medium" style={{ color: current.accent }}>
            {current.title}
          </span>
          <span className="hidden h-3 w-px bg-white/10 sm:block" />
          <span className="text-[12px] text-white/45">{current.tagline}</span>
          <div className="ml-auto hidden items-center gap-1.5 sm:flex">
            {expertise.map((e) => (
              <button
                key={e.id}
                onClick={() => setActive(e.id)}
                aria-label={e.title}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: e.id === active ? 22 : 6,
                  background: e.id === active ? e.accent : "rgba(255,255,255,0.15)",
                }}
              />
            ))}
          </div>
        </div>

        {/* the grid */}
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {expertise.map((item) => (
            <ExpertiseCard
              key={item.id}
              item={item}
              active={active === item.id}
              onActivate={() => setActive(item.id)}
            />
          ))}
        </div>

        {/* principles */}
        <div className="mt-20">
          <div className="mb-8 flex items-center gap-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/50">
              How I work
            </span>
            <span className="h-px flex-1 bg-white/[0.07]" />
          </div>

          <div className="principles-grid grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map((p, i) => (
              <div key={p.title} className="principle-item relative rounded-xl border border-white/[0.07] bg-panel/50 p-5">
                <span className="font-mono text-[10px] text-ember/60">0{i + 1}</span>
                <h4 className="mt-2 font-display text-[15px] font-semibold tracking-tight text-white">
                  {p.title}
                </h4>
                <p className="mt-2 text-[12px] leading-relaxed text-white/45">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
