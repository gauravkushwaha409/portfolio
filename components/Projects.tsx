"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { profile, projects, type Project } from "@/data/site";
import RevealHeading from "./RevealHeading";
import TiltCard from "./TiltCard";
import ThreeCanvas from "./three/ThreeCanvas";
import { sceneConfig, type ModelKey } from "./three/registry";
import ModelChips from "./three/ModelChips";
import { useState } from "react";

function ProjectVisual({ accent, title }: { accent: string; title: string }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl border border-white/[0.07] bg-[#080a11]">
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background: `radial-gradient(circle at 30% 20%, ${accent}33, transparent 55%), radial-gradient(circle at 75% 80%, ${accent}22, transparent 50%)`,
        }}
      />
      <div className="absolute inset-0 bg-grid-faint [background-size:22px_22px] opacity-50" />

      {/* fake app window */}
      <div className="absolute inset-x-6 bottom-6 top-14 flex flex-col overflow-hidden rounded-lg border border-white/[0.08] bg-[#0a0c14]/90 backdrop-blur">
        <div className="flex items-center gap-1.5 border-b border-white/[0.06] px-3 py-2.5">
          <span className="h-2 w-2 rounded-full bg-white/15" />
          <span className="h-2 w-2 rounded-full bg-white/10" />
          <span className="h-2 w-2 rounded-full bg-white/10" />
          <span className="ml-3 font-mono text-[9px] uppercase tracking-[0.2em] text-white/30">
            {title}
          </span>
        </div>
        <div className="flex flex-1 gap-2 p-3">
          <div className="flex w-1/5 flex-col gap-2">
            {[70, 45, 60, 35, 55].map((w, i) => (
              <span
                key={i}
                className="h-1.5 rounded-full bg-white/[0.07]"
                style={{ width: `${w}%` }}
              />
            ))}
          </div>
          <div className="flex flex-1 flex-col gap-2">
            {/* chart bars */}
            <div className="flex flex-1 items-end gap-1.5 rounded-md border border-white/[0.06] p-2.5">
              {[38, 64, 46, 82, 58, 92, 70, 84].map((h, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-sm"
                  style={{
                    height: `${h}%`,
                    background: `linear-gradient(to top, ${accent}cc, ${accent}33)`,
                    opacity: 0.35 + (i / 8) * 0.65,
                  }}
                />
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((k) => (
                <span
                  key={k}
                  className="h-8 rounded-md border border-white/[0.06] bg-white/[0.025]"
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
    </div>
  );
}

function ProjectCard({ p, large }: { p: Project; large?: boolean }) {
  return (
    <TiltCard
      className={`group ${large ? "lg:col-span-6" : "lg:col-span-3"}`}
      innerClassName="flex h-full flex-col"
    >
      <article className="card card-glow flex h-full flex-col !p-0">
        <div className={`relative ${large ? "aspect-[16/10]" : "aspect-[16/11]"} w-full overflow-hidden rounded-t-2xl`}>
          <ProjectVisual accent={p.accent} title={p.title} />
          <div className="absolute left-4 top-4 z-10 flex items-center gap-2">
            <span className="rounded-full border border-white/10 bg-black/50 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/60 backdrop-blur">
              {p.index}
            </span>
            {p.featured && (
              <span className="rounded-full border border-ember/30 bg-ember/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ember backdrop-blur">
                Featured
              </span>
            )}
          </div>
        </div>

        <div className={`flex flex-1 flex-col ${large ? "p-7" : "p-5"}`}>
          <div className="flex items-start justify-between gap-4">
            <h3 className="font-display text-[22px] font-semibold tracking-tight text-white">
              {p.title}
            </h3>
            <div className="text-right">
              <div className="font-display text-lg font-semibold text-ember">
                {p.metric.value}
              </div>
              <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/30">
                {p.metric.label}
              </div>
            </div>
          </div>

          <p className="mt-3 flex-1 text-[13.5px] leading-relaxed text-mist">
            {p.description}
          </p>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {p.tags.map((t) => (
              <span
                key={t}
                className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1 font-mono text-[10.5px] text-white/50"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-5 border-t border-white/[0.06] pt-4">
            {p.href && (
            <a
              href={p.href}
              target="_blank"
              rel="noreferrer"
              className="group/link flex items-center gap-1.5 text-[12.5px] font-medium text-white/80 transition-colors hover:text-ember"
            >
              Live demo
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
              >
                <path d="M7 17L17 7M17 7H8M17 7v9" />
              </svg>
            </a>
            )}
            {p.repo && (
            <a
              href={p.repo}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-[12.5px] text-white/40 transition-colors hover:text-white"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49v-1.7c-2.78.62-3.37-1.37-3.37-1.37-.46-1.18-1.11-1.5-1.11-1.5-.9-.63.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.9 1.57 2.34 1.12 2.91.86.09-.66.35-1.12.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.7 0 0 .84-.28 2.75 1.05a9.3 9.3 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.4.2 2.44.1 2.7.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9v2.81c0 .27.18.6.69.49A10.02 10.02 0 0 0 22 12.25C22 6.58 17.52 2 12 2z" />
              </svg>
              Source
            </a>
            )}
            <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.2em] text-white/20">
              {p.kind}
            </span>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}

export default function Projects() {
  const rootRef = useRef<HTMLDivElement>(null);
  const cfg = sceneConfig.projects;
  const [model, setModel] = useState<ModelKey>(cfg.model);

  useEffect(() => {
    // reduced motion: skip entrance animations, content renders in place
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".project-card-wrap").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 64, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%" },
          }
        );
      });
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="relative py-28 sm:py-36">
      <div className="absolute inset-x-0 top-0 hairline" />

      {/* 3D accent — sits behind the section header */}
      {cfg.enabled && (
        <div className="absolute right-[2%] top-8 -z-10 h-[420px] w-[420px] opacity-65 hidden md:block">
          <ThreeCanvas
            model={model}
            colors={cfg.colors}
            zoom={8.5}
            parallax={0.45}
            showSwitcher={false}
          />
        </div>
      )}

      <div className="container-x">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="section-label mb-6">
              <span className="h-px w-8 bg-ember/60" />
              Selected work
            </span>
            <RevealHeading
              text="Things I've built, shipped and scaled."
              className="heading-lg max-w-[660px]"
              highlightFrom={4}
            />
          </div>
          <a
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center gap-2 pb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40 transition-colors hover:text-white"
          >
            All repos
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </a>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {projects.map((p) => (
            <div key={p.title} className="project-card-wrap lg:col-span-6">
              <div className="h-full">
                <ProjectCard p={p} large={p.featured} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
