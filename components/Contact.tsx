"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { contact, profile } from "@/data/site";

export default function Contact() {
  const rootRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLDivElement>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const copied = copyStatus === "copied";

  useEffect(() => {
    // reduced motion: skip entrance animations, content renders in place
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".contact-line > span",
        { yPercent: 115 },
        {
          yPercent: 0,
          duration: 1.15,
          stagger: 0.1,
          ease: "power4.out",
          scrollTrigger: { trigger: rootRef.current, start: "top 70%" },
        }
      );

      gsap.fromTo(
        ".contact-fade",
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: rootRef.current, start: "top 55%" },
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopyStatus("copied");
    } catch {
      // clipboard blocked (permissions / insecure context): say so in place
      setCopyStatus("failed");
    }
    setTimeout(() => setCopyStatus("idle"), 2400);
  };

  return (
    <div ref={rootRef} className="relative overflow-hidden py-32 sm:py-40">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_55%_at_50%_110%,rgba(99,102,241,0.28),transparent_65%)]" />
      <div className="absolute inset-0 -z-10 bg-grid-faint [background-size:56px_56px] [mask-image:radial-gradient(ellipse_60%_55%_at_50%_100%,#000_10%,transparent_75%)]" />

      <div className="container-x text-center">
        <span className="contact-fade section-label mx-auto mb-8 w-fit">
          <span className="h-px w-6 bg-ember/60" />
          {contact.kicker}
          <span className="h-px w-6 bg-ember/60" />
        </span>

        <h2 className="heading-xl mx-auto max-w-[900px]">
          <span className="contact-line line-mask">
            <span>Let&apos;s build</span>
          </span>
          <span className="contact-line line-mask">
            <span className="text-gradient">something</span>
          </span>
          <span className="contact-line line-mask">
            <span>that ships.</span>
          </span>
        </h2>

        <p className="contact-fade mx-auto mt-8 max-w-[480px] text-[15px] leading-relaxed text-mist">
          {contact.blurb}
        </p>

        <div className="contact-fade mt-12 flex flex-col items-center gap-4">
          <div
            ref={emailRef}
            className="group flex flex-wrap items-center justify-center gap-3"
          >
            <a
              href={`mailto:${profile.email}`}
              className="font-display text-[clamp(1.15rem,3.2vw,1.9rem)] font-medium tracking-tight text-white underline decoration-white/15 decoration-1 underline-offset-[10px] transition-colors hover:decoration-ember"
            >
              {profile.email}
            </a>
            <button
              onClick={copyEmail}
              aria-label="Copy email address"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/50 transition hover:border-ember/40 hover:text-ember"
            >
              {copied ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12l5 5L20 7" />
                </svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="12" height="12" rx="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
              )}
            </button>
          </div>
          <span
            role="status"
            className={`font-mono text-[10.5px] uppercase tracking-[0.24em] transition-opacity duration-300 ${
              copyStatus === "failed" ? "text-rose-400/90" : "text-emerald-400/80"
            } ${copyStatus === "idle" ? "opacity-0" : "opacity-100"}`}
          >
            {copyStatus === "copied" && "Copied to clipboard ✓"}
            {copyStatus === "failed" && "Couldn't copy — select the address above"}
          </span>
        </div>

        <div className="contact-fade mt-14 flex flex-wrap items-center justify-center gap-3">
          <a href={profile.resume} download className="btn-primary">
            Download résumé
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" />
            </svg>
          </a>
          {profile.socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost"
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
