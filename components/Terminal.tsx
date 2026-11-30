"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  runCommand,
  introLines,
  completionsFor,
  longestCommonPrefix,
  QUICK_CHIPS,
  type Line,
  type Seg,
} from "@/lib/terminal";

/* ------------------------------------------------------------------ */
/*  colour map                                                        */
/* ------------------------------------------------------------------ */
const COLOR: Record<NonNullable<Seg["c"]>, string> = {
  dim: "text-white/50",
  text: "text-white/70",
  white: "text-white",
  // follows the `theme <name>` command (sets --term-accent)
  accent: "text-[color:var(--term-accent,#67e8f9)]",
  cyan: "text-cyan-400",
  pink: "text-pink-400",
  green: "text-emerald-400",
  red: "text-rose-400",
  yellow: "text-amber-300",
  bold: "font-semibold text-white",
  link: "text-indigo-300 underline decoration-indigo-400/40 underline-offset-2",
  heading: "text-white font-semibold",
};

type Entry =
  | { kind: "cmd"; text: string }
  | { kind: "out"; lines: Line[] };

function Segments({ segs }: { segs: Seg[] }) {
  return (
    <>
      {segs.map((s, i) => (
        <span key={i} className={s.c ? COLOR[s.c] : "text-white/70"}>
          {s.t}
        </span>
      ))}
    </>
  );
}

export default function Terminal() {
  const [entries, setEntries] = useState<Entry[]>([
    { kind: "out", lines: introLines() },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIndex, setHistIndex] = useState(-1);
  const [hint, setHint] = useState("");
  const [matrix, setMatrix] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  /* ---------- autoscroll ---------- */
  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      const el = bodyRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }, []);

  useEffect(scrollToBottom, [entries, scrollToBottom]);

  /* ---------- navigation helper (works with the smooth-scroll driver) ---------- */
  const navigateTo = useCallback((href: string) => {
    const target = document.querySelector(href);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - 64;
    const driver = (window as unknown as { __scrollTarget?: (y: number) => void })
      .__scrollTarget;
    if (driver) driver(top);
    else window.scrollTo({ top, behavior: "smooth" });
  }, []);

  /* ---------- execute ---------- */
  const execute = useCallback(
    (raw: string) => {
      const value = raw.trim();
      if (!value) return;

      setHistory((h) => [...h, value]);
      setHistIndex(-1);

      const result = runCommand(value);

      if (result.clear) {
        setEntries([]);
        setInput("");
        return;
      }

      setEntries((prev) => [
        ...prev,
        { kind: "cmd", text: value },
        { kind: "out", lines: result.lines },
      ]);
      setInput("");
      setHint("");

      if (result.effect === "matrix") setMatrix(true);
      if (result.navigate) {
        // give the output a beat to render before moving the page
        setTimeout(() => navigateTo(result.navigate!), 320);
      }
    },
    [navigateTo]
  );

  /* ---------- keyboard ---------- */
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      execute(input);
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const next = histIndex === -1 ? history.length - 1 : Math.max(histIndex - 1, 0);
      setHistIndex(next);
      setInput(history[next]);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIndex === -1) return;
      const next = histIndex + 1;
      if (next >= history.length) {
        setHistIndex(-1);
        setInput("");
      } else {
        setHistIndex(next);
        setInput(history[next]);
      }
      return;
    }

    if (e.key === "Escape") {
      // keyboard users leave the terminal with Esc (or Tab on an empty prompt)
      setHint("");
      inputRef.current?.blur();
      return;
    }

    if (e.key === "Tab") {
      if (e.shiftKey || !input.trim()) return; // let focus move on
      const matches = completionsFor(input);
      if (!matches.length) return;
      e.preventDefault();
      if (matches.length === 1) {
        setInput(matches[0] + " ");
        setHint("");
        return;
      }
      const lcp = longestCommonPrefix(matches);
      if (lcp.length > input.length) {
        setInput(lcp);
        setHint("");
      } else {
        setHint(matches.join("   "));
      }
      return;
    }

    if (e.key === "l" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      setEntries([]);
      return;
    }

    if (e.key === "c" && e.ctrlKey) {
      e.preventDefault();
      setEntries((p) => [
        ...p,
        { kind: "cmd", text: input + " (interrupted)" },
      ]);
      setInput("");
      setHint("");
    }
  };

  /* ---------- matrix effect ---------- */
  useEffect(() => {
    if (!matrix) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const chars = "アカサタナハマヤラワｱｲｳｴｵ0123456789ABCDEF";
    let raf = 0;
    let running = true;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();

    const fontSize = 14;
    let columns = Math.floor(canvas.width / fontSize);
    let drops = Array.from({ length: columns }, () => Math.random() * -50);

    const draw = () => {
      if (!running) return;
      ctx.fillStyle = "rgba(5,6,10,0.16)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#22c55e";
      ctx.font = `${fontSize}px ui-monospace, monospace`;

      for (let i = 0; i < drops.length; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(char, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i] += 1;
      }
      raf = requestAnimationFrame(draw);
    };
    draw();

    const stop = setTimeout(() => setMatrix(false), 4200);
    const onResize = () => {
      resize();
      columns = Math.floor(canvas.width / fontSize);
      drops = Array.from({ length: columns }, () => Math.random() * -50);
    };
    window.addEventListener("resize", onResize);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      clearTimeout(stop);
      window.removeEventListener("resize", onResize);
    };
  }, [matrix]);

  return (
    <div className="relative">
      {/* window chrome */}
      <div
        className="relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#07090f] shadow-[0_40px_120px_-60px_rgba(34,211,238,0.55)]"
        onClick={() => inputRef.current?.focus()}
      >
        {/* title bar */}
        <div className="flex items-center gap-2 border-b border-white/[0.07] bg-white/[0.025] px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-3 font-mono text-[11px] text-white/50">
            gaurav@portfolio — zsh
          </span>
          <span className="ml-auto hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/50 sm:flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400/70" />
            interactive
          </span>
        </div>

        {/* scrollback */}
        <div
          ref={bodyRef}
          data-native-scroll
          className="no-scrollbar h-[430px] overflow-y-auto px-4 py-4 font-mono text-[12.5px] leading-[1.7] sm:h-[480px] sm:px-6 sm:text-[13px]"
        >
          <div role="log" aria-live="polite" aria-label="Terminal output">
          {entries.map((entry, i) =>
            entry.kind === "cmd" ? (
              <div key={i} className="mt-3 flex flex-wrap items-baseline gap-x-2">
                <span className="text-[color:var(--term-accent,#22d3ee)]">➜</span>
                <span className="text-indigo-400">~</span>
                <span className="text-white/85">{entry.text}</span>
              </div>
            ) : (
              <div key={i}>
                {entry.lines.map((line, j) => (
                  <div key={j} className="whitespace-pre-wrap break-words">
                    <Segments segs={line.segs} />
                  </div>
                ))}
              </div>
            )
          )}

          </div>

          {/* completion hint */}
          {hint && (
            <div className="mt-2 font-mono text-[11px] text-white/50">{hint}</div>
          )}

          {/* live prompt */}
          <div className="mt-3 flex items-baseline gap-2">
            <span className="shrink-0 text-[color:var(--term-accent,#22d3ee)]">➜</span>
            <span className="shrink-0 text-indigo-400">~</span>
            <div className="relative flex-1">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setHint("");
                }}
                onKeyDown={onKeyDown}
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="off"
                aria-label="Terminal input"
                placeholder="type a command…"
                className="w-full bg-transparent text-white/90 caret-[color:var(--term-accent,#67e8f9)] outline-none placeholder:text-white/50"
              />
            </div>
          </div>
        </div>

        {/* matrix overlay */}
        {matrix && (
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 z-30 h-full w-full opacity-80"
          />
        )}
      </div>

      {/* quick chips — essential for mobile */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 font-mono text-[9px] uppercase tracking-[0.2em] text-white/50">
          Try
        </span>
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => {
              execute(chip);
              inputRef.current?.focus();
            }}
            className="rounded-full border border-white/[0.1] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-white/45 transition hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-cyan-300"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
