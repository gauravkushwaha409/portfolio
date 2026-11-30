"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

export default function TiltCard({
  children,
  className = "",
  innerClassName = "",
  max = 7,
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  max?: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const onMove = (e: React.MouseEvent) => {
    const wrap = wrapRef.current;
    const card = cardRef.current;
    if (!wrap || !card) return;
    if (window.matchMedia("(pointer: coarse)").matches || prefersReducedMotion()) return;

    const rect = wrap.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(card, {
      rotateY: px * max * 2,
      rotateX: -py * max * 2,
      transformPerspective: 1100,
      duration: 0.5,
      ease: "power2.out",
    });

    card.style.setProperty("--mx", `${(px + 0.5) * 100}%`);
    card.style.setProperty("--my", `${(py + 0.5) * 100}%`);
  };

  const onEnter = () => {
    if (!cardRef.current) return;
    gsap.to(cardRef.current, { scale: 1.012, duration: 0.4, ease: "power2.out" });
  };

  const onLeave = () => {
    if (!cardRef.current) return;
    gsap.to(cardRef.current, {
      rotateX: 0,
      rotateY: 0,
      scale: 1,
      duration: 0.9,
      ease: "elastic.out(1, 0.5)",
    });
  };

  return (
    <div
      ref={wrapRef}
      onMouseMove={onMove}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className={`tilt-wrap ${className}`}
    >
      <div ref={cardRef} className={`tilt-card relative h-full ${innerClassName}`}>
        <div
          className="pointer-events-none absolute inset-0 z-10 rounded-2xl opacity-0 transition-opacity duration-500 [background:radial-gradient(420px_circle_at_var(--mx,50%)_var(--my,50%),rgba(255,255,255,0.07),transparent_55%)] group-hover:opacity-100"
        />
        {children}
      </div>
    </div>
  );
}
