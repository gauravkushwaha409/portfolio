"use client";

import { profile } from "@/data/site";

export default function Footer() {
  return (
    <footer className="relative border-t border-white/[0.06]">
      <div className="container-x py-10">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-2.5 font-display text-[14px] font-semibold">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-brand via-ember to-flame text-[9px] font-bold text-ink">
              GK
            </span>
            <span className="text-white/80">
              Gaurav<span className="text-ember">.</span>dev
            </span>
          </div>

          {/* static HTML carries the build year; the client corrects it */}
          <p
            suppressHydrationWarning
            className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-white/50"
          >
            © {new Date().getFullYear()} {profile.name} — Built with Next.js ·
            Three.js · GSAP · Tailwind
          </p>

          <div className="flex items-center gap-4">
            {profile.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-white/50 transition-colors hover:text-ember"
              >
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
