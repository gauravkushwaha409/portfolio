"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { scrollToSection } from "@/lib/scrollTo";
import HeroScene from "./HeroScene";
import Magnetic from "./Magnetic";
import { profile } from "@/data/site";

export default function Hero() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // reduced motion: no intro and no scroll parallax, content stays static
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {}, rootRef);

    // runs later (after the preloader), so register it on the context
    // explicitly — otherwise ctx.revert() would miss these tweens
    const start = () =>
      ctx.add(() => {
        const tl = gsap.timeline({
          defaults: { ease: "power4.out" },
        });

        tl.fromTo(
          ".hero-line > span",
          { yPercent: 118, rotate: 4 },
          { yPercent: 0, rotate: 0, duration: 1.25, stagger: 0.1 },
          0.1
        )
          .fromTo(
            ".hero-kicker",
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.9 },
            0.55
          )
          .fromTo(
            ".hero-sub",
            { y: 26, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.9 },
            0.72
          )
          .fromTo(
            ".hero-content .btn-primary, .hero-content .btn-ghost",
            { y: 22, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8, stagger: 0.08 },
            0.86
          )
          .fromTo(
            ".hero-meta",
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8 },
            0.98
          )
          .fromTo(
            ".hero-scroll-cue",
            { opacity: 0 },
            { opacity: 1, duration: 0.8 },
            1.25
          );

        // subtle parallax + fade as you scroll away
        gsap.to(".hero-content", {
          yPercent: -14,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });

        // staggered vertical drift for the 3d canvas
        gsap.to(".hero-canvas", {
          scale: 1.12,
          ease: "none",
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });

    // wait for the preloader curtain to lift
    if (document.body.classList.contains("site-ready")) {
      start();
    } else {
      window.addEventListener("site:ready", start, { once: true });
    }

    ScrollTrigger.refresh();
    return () => {
      window.removeEventListener("site:ready", start);
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative flex min-h-[100svh] items-center overflow-hidden pb-20 pt-28"
    >
      {/* ambient background */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,rgba(99,102,241,0.22),transparent_65%)]" />
      <div className="absolute inset-0 -z-10 bg-grid-faint [background-size:64px_64px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_35%,#000_20%,transparent_75%)]" />
      <div className="pointer-events-none absolute -left-40 top-1/3 -z-10 h-[480px] w-[480px] rounded-full bg-brand/20 blur-[140px]" />
      <div className="pointer-events-none absolute -right-32 top-16 -z-10 h-[420px] w-[420px] rounded-full bg-ember/10 blur-[120px]" />

      {/* 3D scene — nudged right on desktop so the copy area stays clean */}
      <div className="hero-canvas absolute inset-0 z-[1] lg:left-[22%] xl:left-[27%]">
        <HeroScene />
      </div>

      {/* legibility scrim: solid behind copy on mobile, soft radial on desktop */}
      <div className="pointer-events-none absolute inset-0 z-[2] bg-ink/80 lg:hidden" />
      <div className="pointer-events-none absolute inset-0 z-[2] hidden bg-[linear-gradient(90deg,#05060a_20%,rgba(5,6,10,0.94)_34%,rgba(5,6,10,0.5)_54%,transparent_72%)] lg:block" />

      <div className="container-x hero-content relative z-10">
        <div className="max-w-[680px]">
          <div className="hero-kicker mb-6 flex flex-wrap items-center gap-3">
            <span className="chip">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Available for new roles
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-white/50">
              {profile.yearsExperience} yrs · Full-stack
            </span>
          </div>

          <h1 className="heading-xl">
            <span className="hero-line line-mask">
              <span>Full-stack</span>
            </span>
            <span className="hero-line line-mask">
              <span className="text-gradient">engineer</span>
            </span>
            <span className="hero-line line-mask">
              <span>who ships.</span>
            </span>
          </h1>

          <p className="hero-sub mt-7 max-w-[520px] text-[15px] leading-relaxed text-mist sm:text-base">
            {profile.tagline} {profile.yearsExperience} years turning rough
            product ideas into fast, reliable, beautiful software.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Magnetic>
              <a
                href="#work"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection("#work", 64);
                }}
                className="btn-primary"
              >
                See selected work
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href="#terminal"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection("#terminal", 64);
                }}
                className="btn-ghost"
              >
                <span className="font-mono text-[13px] text-ember">~$</span>
                Try the terminal
              </a>
            </Magnetic>
          </div>

          <div className="hero-meta mt-12 grid grid-cols-3 gap-x-5 gap-y-6 sm:mt-14 sm:flex sm:flex-wrap sm:items-start sm:gap-x-10">
            {profile.stats.slice(0, 3).map((s) => (
              <div key={s.label}>
                <div className="font-display text-xl font-semibold text-white sm:text-2xl">
                  {s.value}
                  <span className="text-ember">{s.suffix}</span>
                </div>
                <div className="mt-1 text-[10.5px] leading-tight text-white/50 sm:text-[11px]">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* scroll cue */}
      <div className="hero-scroll-cue absolute bottom-8 left-1/2 z-10 -translate-x-1/2">
        <div className="flex flex-col items-center gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/50">
            Scroll
          </span>
          <span className="relative h-10 w-px overflow-hidden bg-white/10">
            <span className="absolute inset-x-0 top-0 h-4 animate-[scrollCue_2s_ease-in-out_infinite] bg-gradient-to-b from-ember to-transparent" />
          </span>
        </div>
      </div>

    </div>
  );
}
