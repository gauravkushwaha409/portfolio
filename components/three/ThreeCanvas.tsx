"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { paletteOf, type Palette } from "./shared";
import {
  MODEL_KEYS,
  MODEL_LABELS,
  type ModelKey,
} from "./registry";
import { modelBuilders, type SceneBuilder } from "./models";

/**
 * Browsers cap simultaneous WebGL contexts (Chrome ≈ 16). Rendering five
 * animated scenes at once also tanks weaker GPUs, so we keep a small budget:
 * canvases connect in mount order and the most recent ones stay live.
 * Configure via `MAX_LIVE_SCENES`.
 */
const MAX_LIVE_SCENES = 3;
/** live scene token → callback that turns that scene off when evicted */
const liveScenes = new Map<symbol, () => void>();

export type ThreeCanvasProps = {
  /** which registered model to render */
  model: ModelKey;
  /** shader palette override */
  colors?: Palette;
  /** max rotation / parallax intensity (0–1) */
  intensity?: number;
  /** camera distance */
  zoom?: number;
  /** world units the group is pushed toward the cursor */
  parallax?: number;
  /** extra classes on the wrapper */
  className?: string;
  /** show a dev chip row to preview every model in-place */
  showSwitcher?: boolean;
  /** fires when the user picks a different model in the switcher */
  onModelChange?: (model: ModelKey) => void;
  /** pause animation entirely (e.g. section offscreen) */
  paused?: boolean;
  /** render the model chips in a bar below the canvas instead of overlaying it */
  switcherPlacement?: "overlay" | "below";
};

export default function ThreeCanvas({
  model,
  colors,
  intensity = 1,
  zoom = 7.5,
  parallax = 0.35,
  className = "",
  showSwitcher = false,
  onModelChange,
  paused = false,
  switcherPlacement = "overlay",
}: ThreeCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(paused);
  // refs may only be written outside render (React 19 / compiler rules)
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  const activeRef = useRef(false);
  const [budgeted, setBudgeted] = useState(true);

  // claim a GPU slot while on screen; release it when scrolled away
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const token = Symbol("scene");
    let claimed = false;

    const claim = () => {
      if (claimed) return;
      claimed = true;
      liveScenes.set(token, () => {
        // stays `claimed` until it scrolls away, so it won't steal a slot back
        activeRef.current = false;
        setBudgeted(false);
      });
      // evict the oldest scenes (Map keeps insertion order) if over budget
      while (liveScenes.size > MAX_LIVE_SCENES) {
        const [oldest, evict] = liveScenes.entries().next().value!;
        liveScenes.delete(oldest);
        evict();
      }
      activeRef.current = liveScenes.has(token);
      setBudgeted(activeRef.current);
    };

    const release = () => {
      if (!claimed) return;
      claimed = false;
      liveScenes.delete(token);
      activeRef.current = false;
      setBudgeted(false);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) claim();
        else release();
      },
      { rootMargin: "25% 0px" }
    );
    io.observe(mount);

    return () => {
      io.disconnect();
      release();
    };
  }, []);

  // keep the latest builder in a ref so the switcher can hot-swap models
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !budgeted) return;

    const isSmall =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 768px)").matches;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = mount.clientWidth || 1;
    let height = mount.clientHeight || 1;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmall ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, zoom);

    const group = new THREE.Group();
    scene.add(group);

    const palette = paletteOf(colors);
    const builder: SceneBuilder = modelBuilders[model];
    const built = builder({ isSmall, palette, intensity });

    for (const obj of [built.root]) group.add(obj);

    /* ---------- input ---------- */
    const targetMouse = new THREE.Vector2(0, 0);
    const currentMouse = new THREE.Vector2(0, 0);

    const onPointerMove = (e: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      targetMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      targetMouse.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    };
    // listen on the whole window so the model reacts before hovering it
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      width = mount.clientWidth || 1;
      height = mount.clientHeight || 1;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmall ? 1.5 : 2));
    };
    window.addEventListener("resize", onResize);

    let isVisible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    io.observe(mount);

    const clock = new THREE.Clock();
    let raf = 0;
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      raf = requestAnimationFrame(tick);
      if (!isVisible || pausedRef.current) return;

      // reduced motion slows every loop: time, rotation and pointer follow
      const speed = prefersReduced ? 0.12 : 1;
      const t = clock.getElapsedTime() * speed;

      currentMouse.lerp(targetMouse, 0.05 * speed);
      built.update?.(t, currentMouse, speed);
      group.rotation.z = currentMouse.x * 0.05 * parallax;

      renderer.render(scene, camera);
    };
    tick();

    /* ---------- cleanup ---------- */
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      built.dispose();
      renderer.dispose();
      renderer.forceContextLoss(); // free the WebGL context slot right away
      if (renderer.domElement.parentElement === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, zoom, intensity, parallax, JSON.stringify(colors), budgeted]);

  const switcher = showSwitcher ? (
    <div
      className={
        switcherPlacement === "below"
          ? "mt-2 flex flex-wrap items-center justify-center gap-1.5"
          : "absolute inset-x-0 bottom-3 z-40 flex flex-wrap items-center justify-center gap-1.5 px-3"
      }
    >
      <span className="mr-1 font-mono text-[9px] uppercase tracking-[0.2em] text-white/50">
        Model
      </span>
      {MODEL_KEYS.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => onModelChange?.(key)}
          className={`pointer-events-auto rounded-full border px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] transition ${
            key === model
              ? "border-ember/50 bg-ember/15 text-ember"
              : "border-white/[0.1] bg-black/50 text-white/50 hover:border-white/25 hover:text-white/70"
          }`}
        >
          {MODEL_LABELS[key]}
        </button>
      ))}
    </div>
  ) : null;

  return (
    <div
      className={`relative w-full ${switcherPlacement === "below" ? "" : "h-full"} ${className}`}
    >
      <div
        ref={mountRef}
        aria-hidden="true"
        className={
          switcherPlacement === "below"
            ? "pointer-events-none relative aspect-square w-full"
            : "pointer-events-none h-full w-full"
        }
      />

      {/* quiet placeholder while this scene is outside the GPU budget */}
      {!budgeted && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-24 w-24 rounded-full border border-white/[0.06] bg-[radial-gradient(circle,rgba(99,102,241,0.12),transparent_70%)]" />
        </div>
      )}

      {switcherPlacement === "overlay" && switcher}

      {switcherPlacement === "below" && switcher}
    </div>
  );
}
