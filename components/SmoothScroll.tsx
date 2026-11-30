"use client";

import { useEffect } from "react";

/**
 * Lightweight smooth-scroll driver (dependency-free).
 *
 * • Wheel + keyboard scrolling is eased through rAF.
 * • Anchor links / programmatic navigation use `window.__scrollTarget(y)`
 *   so they share the same easing curve.
 * • External scrolls (scrollbar drag, find-in-page) are detected and resynced.
 * • Disabled entirely for touch devices and reduced-motion users.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;

    const win = window as unknown as { __scrollTarget?: (y: number) => void };

    if (reduce || isTouch) {
      win.__scrollTarget = (y: number) =>
        window.scrollTo({ top: y, behavior: "smooth" });
      return () => {
        delete win.__scrollTarget;
      };
    }

    let current = window.scrollY;
    let target = window.scrollY;
    let raf = 0;

    const maxScroll = () =>
      Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
    const clamp = (v: number) => Math.min(Math.max(v, 0), maxScroll());

    win.__scrollTarget = (y: number) => {
      // adopt the true position first so we don't animate from a stale value
      current = window.scrollY;
      target = clamp(y);
    };

    const onWheel = (e: WheelEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && el.closest("[data-native-scroll]")) return;
      if (e.ctrlKey) return;
      e.preventDefault();
      const delta =
        e.deltaMode === 1
          ? e.deltaY * 24
          : e.deltaMode === 2
          ? e.deltaY * window.innerHeight
          : e.deltaY;
      current = window.scrollY;
      target = clamp(target + delta * 1.02);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = e.target as HTMLElement | null;
      if (
        el &&
        (el.isContentEditable ||
          el.closest("input, textarea, select, [data-native-scroll]"))
      )
        return;
      // Space activates focused buttons and links — leave it alone there
      if (e.key === " " && el?.closest("button, a, [role='button']")) return;

      const vh = window.innerHeight;
      let next: number | null = null;
      if (e.key === "ArrowDown") next = target + vh * 0.16;
      else if (e.key === "ArrowUp") next = target - vh * 0.16;
      else if (e.key === "PageDown" || (e.key === " " && !e.shiftKey))
        next = target + vh * 0.85;
      else if (e.key === "PageUp" || (e.key === " " && e.shiftKey))
        next = target - vh * 0.85;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = maxScroll();
      if (next !== null) {
        // stop the native scroll so the page doesn't move twice
        e.preventDefault();
        current = window.scrollY;
        target = clamp(next);
      }
    };

    // Only treat scroll events as "external" when we're settled.
    const onScroll = () => {
      if (Math.abs(target - current) > 1.5) return; // mid-animation
      const y = window.scrollY;
      if (Math.abs(y - current) > 2) {
        current = y;
        target = y;
      }
    };

    const onResize = () => {
      target = clamp(target);
    };

    const loop = () => {
      const diff = target - current;
      if (Math.abs(diff) > 0.35) {
        current += diff * 0.105;
      } else {
        current = target;
      }
      // avoid pointless writes
      if (Math.abs(window.scrollY - current) > 0.5) {
        window.scrollTo({ top: current, behavior: "instant" as ScrollBehavior });
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      delete win.__scrollTarget;
    };
  }, []);

  return null;
}
