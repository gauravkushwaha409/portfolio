"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { experiences } from "@/data/site";
import RevealHeading from "./RevealHeading";
import ThreeCanvas from "./three/ThreeCanvas";
import { sceneConfig, type ModelKey } from "./three/registry";
import ModelChips from "./three/ModelChips";
import { useState } from "react";

export default function Experience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const cfg = sceneConfig.experience;
  const [model, setModel] = useState<ModelKey>(cfg.model);

  useEffect(() => {
    // reduced motion: skip entrance animations, content renders in place
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      // progress line grows with scroll
      gsap.fromTo(
        ".timeline-line-fill",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: ".timeline",
            start: "top 70%",
            end: "bottom 72%",
            scrub: 0.6,
          },
        }
      );

      gsap.utils.toArray<HTMLElement>(".timeline-item").forEach((item) => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: item, start: "top 80%" },
        });

        tl.fromTo(
          item.querySelector(".exp-dot"),
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2.2)" }
        )
          .fromTo(
            item.querySelector(".exp-card"),
            { y: 44, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.95, ease: "power3.out" },
            "-=0.25"
          )
          .fromTo(
            item.querySelectorAll(".exp-highlight"),
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: "power2.out" },
            "-=0.55"
          )
          .fromTo(
            item.querySelectorAll(".exp-tag"),
            { y: 10, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.4, stagger: 0.045 },
            "-=0.4"
          );
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="relative py-28 sm:py-36">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_50%_40%_at_80%_20%,rgba(34,211,238,0.06),transparent_60%)]" />

      {/* 3D accent — pinned to the right rail, behind the timeline */}
      {cfg.enabled && (
        <div className="absolute right-[-6%] top-1/3 -z-10 hidden h-[560px] w-[560px] opacity-60 lg:block xl:right-[2%]">
          <ThreeCanvas
            model={model}
            colors={cfg.colors}
            zoom={8}
            parallax={0.4}
            showSwitcher={false}
          />
        </div>
      )}

      <div className="container-x">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="section-label mb-6">
              <span className="h-px w-8 bg-ember/60" />
              Experience
            </span>
            <RevealHeading
              text="Where I've made an impact."
              className="heading-lg max-w-[640px]"
              highlightFrom={3}
            />
          </div>
          <div className="pb-2">
            <p className="max-w-[280px] text-[13px] leading-relaxed text-mist">
              3+ years across startups and agencies — always on product teams,
              always close to users.
            </p>
            {cfg.enabled && cfg.showSwitcher && (
              <ModelChips
                model={model}
                onChange={setModel}
                label="Accent model"
                className="mt-4 w-fit"
              />
            )}
          </div>
        </div>

        <div className="timeline relative mt-16">
          {/* rail */}
          <div className="absolute bottom-0 left-[7px] top-2 w-px bg-white/[0.08] sm:left-[11px]">
            <div className="timeline-line-fill h-full w-full origin-top bg-gradient-to-b from-brand via-ember to-flame/60" />
          </div>

          <div className="space-y-14">
            {experiences.map((exp, i) => (
              <div
                key={exp.company}
                className="timeline-item relative pl-10 sm:pl-16"
              >
                {/* dot */}
                <div className="exp-dot absolute left-0 top-2 flex h-[15px] w-[15px] items-center justify-center rounded-full border border-ember/40 bg-ink sm:h-[23px] sm:w-[23px]">
                  <span className="h-[5px] w-[5px] rounded-full bg-ember sm:h-2 sm:w-2" />
                </div>

                <div className="exp-card card card-glow group">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h3 className="font-display text-xl font-semibold tracking-tight text-white sm:text-[22px]">
                          {exp.role}
                        </h3>
                        <span className="rounded-full border border-ember/25 bg-ember/[0.07] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ember">
                          {exp.period}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[13px] text-white/60">
                        {exp.company} · {exp.location}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-white/20">
                      0{experiences.length - i}
                    </span>
                  </div>

                  <p className="mt-4 text-[13.5px] leading-relaxed text-white/60">
                    {exp.summary}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {exp.highlights.map((h) => (
                      <li
                        key={h}
                        className="exp-highlight flex gap-3 text-[13px] leading-relaxed text-white/60"
                      >
                        <svg
                          className="mt-[3px] h-3.5 w-3.5 shrink-0 text-ember/70"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12l5 5L20 7" />
                        </svg>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap gap-1.5">
                    {exp.stack.map((s) => (
                      <span
                        key={s}
                        className="exp-tag rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1 font-mono text-[10.5px] text-white/50"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
