"use client";

import { MODEL_KEYS, MODEL_LABELS, type ModelKey } from "./registry";

/**
 * A compact chip row for live-swapping which 3D model a section renders.
 * Drop it under any canvas — it's purely a design-time aid.
 */
export default function ModelChips({
  model,
  onChange,
  className = "",
  label = "3D model",
}: {
  model: ModelKey;
  onChange: (m: ModelKey) => void;
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={`mt-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 ${className}`}
    >
      <span className="mr-1 font-mono text-[9px] uppercase tracking-[0.2em] text-white/25">
        {label}
      </span>
      {MODEL_KEYS.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => onChange(key)}
          aria-pressed={key === model}
          className={`rounded-full border px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] transition ${
            key === model
              ? "border-ember/50 bg-ember/15 text-ember"
              : "border-white/[0.1] bg-black/40 text-white/40 hover:border-white/25 hover:text-white/70"
          }`}
        >
          {MODEL_LABELS[key]}
        </button>
      ))}
    </div>
  );
}
