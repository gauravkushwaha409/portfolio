"use client";

import { Fragment, useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * Splits a heading into words and reveals them with a masked
 * line-slide as the element enters the viewport.
 */
export default function RevealHeading({
  text,
  className = "",
  highlightFrom,
}: {
  text: string;
  className?: string;
  highlightFrom?: number;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".rh-word > span",
        { yPercent: 112, rotate: 3 },
        {
          yPercent: 0,
          rotate: 0,
          duration: 1.05,
          stagger: 0.055,
          ease: "power4.out",
          scrollTrigger: { trigger: el, start: "top 86%" },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  const words = text.split(" ");

  return (
    <h2 ref={ref} className={className}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="rh-word line-mask line-mask--inline">
            <span
              className={
                highlightFrom !== undefined && i >= highlightFrom
                  ? "text-gradient-soft inline-block"
                  : "inline-block"
              }
            >
              {word}
            </span>
          </span>
          {/* real spaces keep the heading readable for screen readers and search */}
          {i < words.length - 1 && " "}
        </Fragment>
      ))}
    </h2>
  );
}
