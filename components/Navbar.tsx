"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { navLinks, profile } from "@/data/site";
import { scrollToSection } from "@/lib/scrollTo";

export default function Navbar() {
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        ".nav-item",
        { y: -18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.06,
          ease: "power3.out",
          delay: 2.35,
        }
      );
    }, navRef);

    return () => {
      window.removeEventListener("scroll", onScroll);
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (sheet) sheet.inert = !open; // closed sheet: out of tab order + a11y tree

    // only touch the scroll lock on real changes, so the initial run
    // doesn't clear the preloader's lock
    if (open) {
      document.documentElement.style.overflow = "hidden";
      sheet?.querySelector<HTMLElement>("a")?.focus();
    } else if (wasOpen.current) {
      document.documentElement.style.overflow = "";
    }
    wasOpen.current = open;
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (href: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setOpen(false);
    scrollToSection(href === "#top" ? "#top" : href, 64);
  };

  return (
    <header
      ref={navRef}
      className={`fixed inset-x-0 top-0 z-[90] transition-all duration-500 ${
        scrolled
          ? "border-b border-white/[0.06] bg-ink/70 backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <div className="container-x flex h-[72px] items-center justify-between">
        <a
          href="#top"
          onClick={go("#top")}
          className="nav-item group flex items-center gap-2.5 font-display text-[15px] font-semibold tracking-tight"
        >
          <span className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand via-ember to-flame text-[11px] font-bold text-ink">
            GK
            <span className="absolute inset-0 rounded-lg bg-gradient-to-br from-brand via-ember to-flame opacity-40 blur-md transition group-hover:opacity-70" />
          </span>
          <span className="text-white/90">
            Gaurav<span className="text-ember">.</span>dev
          </span>
        </a>

        <nav className="hidden items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.025] p-1 backdrop-blur-md md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={go(link.href)}
              className="nav-item rounded-full px-4 py-2 text-[13px] text-white/60 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav-item hidden items-center gap-3 md:flex">
          <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-white/40">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            Open to work
          </span>
          <a href={`mailto:${profile.email}`} className="btn-ghost !px-5 !py-2.5 text-[13px]">
            Hire me
          </a>
        </div>

        {/* mobile toggle */}
        <button
          ref={toggleRef}
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
          className="nav-item relative z-[95] flex h-10 w-10 flex-col items-center justify-center gap-[5px] rounded-full border border-white/10 bg-white/[0.04] md:hidden"
        >
          <span
            className={`h-[1.5px] w-4 bg-white transition-transform duration-300 ${
              open ? "translate-y-[3.25px] rotate-45" : ""
            }`}
          />
          <span
            className={`h-[1.5px] w-4 bg-white transition-transform duration-300 ${
              open ? "-translate-y-[3.25px] -rotate-45" : ""
            }`}
          />
        </button>
      </div>

      {/* mobile sheet */}
      <div
        id="mobile-nav"
        ref={sheetRef}
        className={`fixed inset-0 z-[92] flex flex-col justify-center bg-ink/95 px-8 backdrop-blur-2xl transition-all duration-500 md:hidden ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <nav className="flex flex-col gap-2">
          {navLinks.map((link, i) => (
            <a
              key={link.href}
              href={link.href}
              onClick={go(link.href)}
              style={{ transitionDelay: `${open ? 80 + i * 55 : 0}ms` }}
              className={`border-b border-white/[0.06] py-5 font-display text-3xl font-medium tracking-tight transition-all duration-500 ${
                open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              }`}
            >
              <span className="mr-3 font-mono text-xs text-ember/70">0{i + 1}</span>
              {link.label}
            </a>
          ))}
        </nav>
        <a
          href={`mailto:${profile.email}`}
          className="btn-primary mt-10 w-fit"
        >
          {profile.email}
        </a>
      </div>
    </header>
  );
}
