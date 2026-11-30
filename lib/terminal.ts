import {
  profile,
  about,
  experiences,
  expertise,
  projects,
  skillGroups,
  contact,
  navLinks,
} from "@/data/site";

/* ------------------------------------------------------------------ */
/*  Output model — a terminal line is a list of styled segments       */
/* ------------------------------------------------------------------ */
export type Seg = {
  t: string;
  c?:
    | "dim"
    | "text"
    | "white"
    | "accent"
    | "cyan"
    | "pink"
    | "green"
    | "red"
    | "yellow"
    | "bold"
    | "link"
    | "heading";
};

export type Line = { segs: Seg[] };

export type CommandResult = {
  lines: Line[];
  /** optionally scroll the page to a section */
  navigate?: string;
  /** clear the scrollback */
  clear?: boolean;
  /** trigger a visual effect */
  effect?: "matrix";
};

export type Command = {
  name: string;
  aliases?: string[];
  summary: string;
  usage?: string;
  group: "info" | "work" | "fun" | "system";
  run: (args: string[]) => CommandResult;
};

/* ---------- tiny builders ---------- */
const L = (...segs: Seg[]): Line => ({ segs });
const t = (s: string, c?: Seg["c"]): Seg => ({ t: s, c });
const blank = (): Line => L(t(" "));

const ACCENT = "#22d3ee";

/* ------------------------------------------------------------------ */
/*  ASCII banner                                                      */
/* ------------------------------------------------------------------ */
const BANNER: Line[] = [
  L(t("     ██████   █████   ██   ██  ██████    █████   ██   ██ ", "accent")),
  L(t("    ██       ██   ██  ██   ██  ██   ██  ██   ██  ██   ██ ", "accent")),
  L(t("    ██  ███  ███████  ██   ██  ██████   ███████  ██   ██ ", "accent")),
  L(t("    ██   ██  ██   ██  ██   ██  ██   ██  ██   ██   ██ ██  ", "accent")),
  L(t("     ██████  ██   ██   █████   ██   ██  ██   ██    ███   ", "accent")),
  blank(),
  L(t(`   ${profile.name} `, "white"), t("· ", "dim"), t("Full-Stack Software Engineer", "cyan")),
  L(t("   Type ", "dim"), t("help", "accent"), t(" to see what I can do.", "dim")),
  blank(),
];

const HELP_GROUPS: { key: Command["group"]; label: string }[] = [
  { key: "info", label: "about me" },
  { key: "work", label: "work & proof" },
  { key: "fun", label: "for fun" },
  { key: "system", label: "terminal" },
];

/* ------------------------------------------------------------------ */
/*  Commands                                                          */
/* ------------------------------------------------------------------ */
export const commands: Command[] = [
  {
    name: "help",
    aliases: ["?", "man"],
    summary: "List every available command",
    group: "system",
    run: () => {
      const lines: Line[] = [blank()];
      for (const g of HELP_GROUPS) {
        const cmds = commands.filter((c) => c.group === g.key && c.name !== "__hidden");
        if (!cmds.length) continue;
        lines.push(L(t(`  ${g.label.toUpperCase()}`, "dim")));
        for (const c of cmds) {
          lines.push(
            L(
              t("    ", "dim"),
              t(c.name.padEnd(12, " "), "accent"),
              t(c.summary, "text")
            )
          );
        }
        lines.push(blank());
      }
      lines.push(
        L(
          t("  tip: ", "dim"),
          t("Tab", "cyan"),
          t(" autocompletes · ", "dim"),
          t("↑ ↓", "cyan"),
          t(" walks history · ", "dim"),
          t("Ctrl+L", "cyan"),
          t(" clears", "dim")
        )
      );
      lines.push(blank());
      return { lines };
    },
  },

  {
    name: "whoami",
    aliases: ["me", "about"],
    summary: "Who I am, in one breath",
    group: "info",
    run: () => ({
      lines: [
        blank(),
        L(t("  "), t(profile.name, "white"), t("  —  ", "dim"), t(profile.role, "accent")),
        L(t("  "), t(profile.location, "dim")),
        blank(),
        ...about.paragraphs.slice(0, 2).map((p) =>
          L(t("  "), t(p, "text"))
        ),
        blank(),
        L(
          t("  "),
          ...profile.stats.flatMap((s, i) => [
            t(`${s.value}${s.suffix}`, "accent"),
            t(` ${s.label}`, "dim"),
            ...(i < profile.stats.length - 1 ? [t("   ·   ", "dim")] : []),
          ])
        ),
        blank(),
      ],
      navigate: "#about",
    }),
  },

  {
    name: "skills",
    aliases: ["stack", "tech"],
    summary: "My stack, grouped by discipline",
    group: "info",
    run: () => {
      const lines: Line[] = [blank()];
      for (const g of skillGroups) {
        lines.push(L(t(`  ${g.title.toUpperCase()}`, "cyan")));
        lines.push(
          L(
            t("    "),
            ...g.items.flatMap((s, i) => [
              t(s.name, "text"),
              t(` ${s.level}%`, "dim"),
              ...(i < g.items.length - 1 ? [t("  ·  ", "dim")] : []),
            ])
          )
        );
        lines.push(blank());
      }
      lines.push(
        L(t("  Try ", "dim"), t("expertise", "accent"), t(" for the deeper version.", "dim"))
      );
      lines.push(blank());
      return { lines };
    },
  },

  {
    name: "expertise",
    aliases: ["depth", "specialties"],
    summary: "Six disciplines with the details behind them",
    group: "info",
    run: () => {
      const lines: Line[] = [blank()];
      for (const e of expertise) {
        lines.push(
          L(
            t(`  ${e.index} `, "dim"),
            t(e.title, "white"),
            t(`  ${e.level}%`, "accent"),
            t(`  ·  ${e.years}`, "dim")
          )
        );
        lines.push(L(t("     "), t(e.tagline, "text")));
        lines.push(blank());
      }
      lines.push(
        L(t("  Full detail: ", "dim"), t("open expertise", "accent"))
      );
      lines.push(blank());
      return { lines };
    },
  },

  {
    name: "experience",
    aliases: ["work-history", "jobs", "cv"],
    summary: "Where I've worked and what I shipped",
    group: "info",
    run: () => {
      const lines: Line[] = [blank()];
      for (const x of experiences) {
        lines.push(
          L(
            t("  ", "dim"),
            t(x.role, "white"),
            t("  @ ", "dim"),
            t(x.company, "cyan")
          )
        );
        lines.push(L(t(`     ${x.period}  ·  ${x.location}`, "dim")));
        lines.push(L(t("     "), t(x.summary, "text")));
        for (const h of x.highlights.slice(0, 2)) {
          lines.push(L(t("     › ", "accent"), t(h, "dim")));
        }
        lines.push(blank());
      }
      return { lines, navigate: "#experience" };
    },
  },

  {
    name: "projects",
    aliases: ["work", "ls-work"],
    summary: "Things I've built, with the receipts",
    group: "info",
    run: () => {
      const lines: Line[] = [blank()];
      for (const p of projects) {
        lines.push(
          L(
            t(`  ${p.index} `, "dim"),
            t(p.title, "white"),
            t(`   ${p.metric.value} ${p.metric.label}`, "accent")
          )
        );
        lines.push(L(t("      "), t(p.description, "text")));
        lines.push(
          L(
            t("      ", "dim"),
            ...p.tags.flatMap((tag, i) => [
              t(tag, "dim"),
              ...(i < p.tags.length - 1 ? [t(" · ", "dim")] : []),
            ])
          )
        );
        lines.push(blank());
      }
      return { lines, navigate: "#work" };
    },
  },

  {
    name: "contact",
    aliases: ["email", "reach"],
    summary: "How to reach me (and my résumé)",
    group: "info",
    run: () => ({
      lines: [
        blank(),
        L(t("  email    "), t(profile.email, "accent")),
        ...profile.socials.map((s) =>
          L(t(`  ${s.label.toLowerCase().padEnd(9, " ")}`), t(s.href, "accent"))
        ),
        L(t("  resume   "), t(profile.resume, "accent")),
        blank(),
        L(t("  I reply within 24 hours. ", "dim")),
        blank(),
      ],
      navigate: "#contact",
    }),
  },

  {
    name: "resume",
    aliases: ["cv-download"],
    summary: "Open my résumé PDF",
    group: "info",
    run: () => {
      if (typeof window !== "undefined") {
        window.open(profile.resume, "_blank");
      }
      return {
        lines: [blank(), L(t("  Opening résumé… ", "green"), t(profile.resume, "dim")), blank()],
      };
    },
  },

  {
    name: "open",
    summary: "Jump to a section — open <about|experience|expertise|work|skills|contact>",
    usage: "open <section>",
    group: "system",
    run: (args) => {
      const key = (args[0] || "").toLowerCase().replace("#", "");
      const found = navLinks.find((n) => n.href.replace("#", "") === key);
      if (!found) {
        return {
          lines: [
            blank(),
            L(t("  unknown section: ", "red"), t(key || "(none)", "white")),
            L(
              t("  available: ", "dim"),
              ...navLinks.flatMap((n, i) => [
                t(n.href.replace("#", ""), "accent"),
                ...(i < navLinks.length - 1 ? [t(" · ", "dim")] : []),
              ])
            ),
            blank(),
          ],
        };
      }
      return {
        lines: [blank(), L(t("  → ", "accent"), t(found.label, "white")), blank()],
        navigate: found.href,
      };
    },
  },

  {
    name: "ls",
    aliases: ["dir"],
    summary: "List sections like a filesystem",
    group: "system",
    run: () => ({
      lines: [
        blank(),
        L(
          t("  ", "dim"),
          ...navLinks.flatMap((n, i) => [
            t(`${n.href.replace("#", "")}/`, "cyan"),
            ...(i < navLinks.length - 1 ? [t("   ", "dim")] : []),
          ])
        ),
        blank(),
        L(t("  ", "dim"), t("README.md", "text"), t("   site.ts", "text"), t("   résumé.pdf", "text")),
        blank(),
      ],
    }),
  },

  {
    name: "theme",
    summary: "Flip the accent palette — theme <indigo|cyan|pink|matrix>",
    usage: "theme <name>",
    group: "fun",
    run: (args) => {
      const themes: Record<string, string> = {
        indigo: "#6366f1",
        cyan: "#22d3ee",
        pink: "#f472b6",
        matrix: "#22c55e",
      };
      const pick = (args[0] || "").toLowerCase();
      if (!themes[pick]) {
        return {
          lines: [
            blank(),
            L(
              t("  themes: ", "dim"),
              ...Object.keys(themes).flatMap((k, i) => [
                t(k, "accent"),
                ...(i < Object.keys(themes).length - 1 ? [t(" · ", "dim")] : []),
              ])
            ),
            blank(),
          ],
        };
      }
      if (typeof document !== "undefined") {
        document.documentElement.style.setProperty("--term-accent", themes[pick]);
      }
      return {
        lines: [blank(), L(t("  accent set to ", "green"), t(pick, "white")), blank()],
      };
    },
  },

  {
    name: "sudo",
    summary: "Try it",
    group: "fun",
    run: (args) => {
      const sub = (args.join(" ") || "").toLowerCase();
      if (sub.replace(/[\s-]/g, "").includes("hire")) {
        return {
          lines: [
            blank(),
            L(t("  [sudo] password for recruiter: ", "dim"), t("********", "white")),
            blank(),
            L(t("  ✓ permission granted.", "green")),
            blank(),
            L(t("  Excellent decision. Let's talk:", "white")),
            L(t("  → ", "accent"), t(profile.email, "accent")),
            blank(),
            L(t("  (I'm also fine with plain `contact`)", "dim")),
            blank(),
          ],
          navigate: "#contact",
        };
      }
      return {
        lines: [
          blank(),
          L(t("  Nice try. ", "red"), t("Hint: ", "dim"), t("sudo hire-me", "accent")),
          blank(),
        ],
      };
    },
  },

  {
    name: "coffee",
    summary: "Fuel readings",
    group: "fun",
    run: () => ({
      lines: [
        blank(),
        L(t("        ) )", "yellow")),
        L(t("       ( (", "yellow")),
        L(t("      .------.", "white")),
        L(t("      |      |]", "white")),
        L(t("      |______| ", "white")),
        L(t("       \\____/  ", "white")),
        blank(),
        L(t("  caffeine levels: ", "dim"), t("optimal", "green")),
        L(t("  deploy risk:     ", "dim"), t("acceptable", "green")),
        blank(),
      ],
    }),
  },

  {
    name: "matrix",
    summary: "Enter the matrix",
    group: "fun",
    run: () => ({
      effect: "matrix",
      lines: [blank(), L(t("  waking up…", "green")), blank()],
    }),
  },

  {
    name: "clear",
    aliases: ["cls"],
    summary: "Clear the screen",
    group: "system",
    run: () => ({ lines: [], clear: true }),
  },

  {
    name: "history",
    summary: "Show command history",
    group: "system",
    run: () => ({
      lines: [
        blank(),
        L(t("  history is stored in this session only. ", "dim")),
        L(t("  use ", "dim"), t("↑ ↓", "accent"), t(" to recall it.", "dim")),
        blank(),
      ],
    }),
  },

  {
    name: "exit",
    summary: "There's no escape",
    group: "system",
    run: () => ({
      lines: [blank(), L(t("  You can check out any time you like…", "dim")), L(t("  …but you can never leave. 🎸", "accent")), blank()],
    }),
  },
];

/* ------------------------------------------------------------------ */
/*  Lookup + completion                                               */
/* ------------------------------------------------------------------ */
export const COMMAND_NAMES = commands.flatMap((c) => [c.name, ...(c.aliases || [])]);

export function resolveCommand(input: string): Command | undefined {
  const name = input.trim().split(/\s+/)[0]?.toLowerCase();
  if (!name) return undefined;
  return commands.find((c) => c.name === name || c.aliases?.includes(name));
}

/** longest common prefix — used for Tab completion */
export function longestCommonPrefix(values: string[]): string {
  if (!values.length) return "";
  let prefix = values[0];
  for (const v of values) {
    while (!v.startsWith(prefix)) {
      prefix = prefix.slice(0, -1);
      if (!prefix) return "";
    }
  }
  return prefix;
}

export function completionsFor(input: string): string[] {
  const parts = input.split(/\s+/);
  if (parts.length <= 1) {
    return COMMAND_NAMES.filter((n) => n.startsWith(parts[0] || "")).sort();
  }
  // sub-command completion
  const head = parts[0].toLowerCase();
  const frag = parts[parts.length - 1].toLowerCase();
  if (head === "open") {
    return navLinks
      .map((n) => n.href.replace("#", ""))
      .filter((n) => n.startsWith(frag));
  }
  if (head === "theme") {
    return ["indigo", "cyan", "pink", "matrix"].filter((n) => n.startsWith(frag));
  }
  return [];
}

/* ------------------------------------------------------------------ */
/*  "did you mean …?"                                                 */
/* ------------------------------------------------------------------ */
function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        prev + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      prev = tmp;
    }
  }
  return row[b.length];
}

function suggestCommand(head: string): string | undefined {
  // "hire", "hireme", "hire-me" … all mean the sudo easter egg
  if (head.replace(/[\s-]/g, "").startsWith("hire")) return "sudo hire-me";

  let best: string | undefined;
  let bestScore = Infinity;
  for (const name of COMMAND_NAMES) {
    const score = name.startsWith(head) ? 0 : editDistance(head, name);
    if (score < bestScore) {
      best = name;
      bestScore = score;
    }
  }
  return bestScore <= 2 ? best : undefined;
}

/* ------------------------------------------------------------------ */
/*  Execute                                                           */
/* ------------------------------------------------------------------ */
export function runCommand(raw: string): CommandResult {
  const input = raw.trim();
  if (!input) return { lines: [] };

  const [head, ...args] = input.split(/\s+/);
  const cmd = resolveCommand(head);

  if (!cmd) {
    const suggestion = suggestCommand(head.toLowerCase());
    return {
      lines: [
        blank(),
        L(t(`  command not found: `, "red"), t(head, "white")),
        ...(suggestion
          ? [L(t("  did you mean ", "dim"), t(suggestion, "accent"), t("?", "dim"))]
          : [L(t("  type ", "dim"), t("help", "accent"), t(" to see everything.", "dim"))]),
        blank(),
      ],
    };
  }

  try {
    return cmd.run(args);
  } catch {
    return {
      lines: [blank(), L(t("  something broke. ironic, for a portfolio.", "red")), blank()],
    };
  }
}

/* ------------------------------------------------------------------ */
/*  Intro                                                             */
/* ------------------------------------------------------------------ */
export function introLines(): Line[] {
  return [
    ...BANNER,
    L(t("  Last login: ", "dim"), t(new Date().toDateString(), "text")),
    L(t("  Try: ", "dim"), t("whoami", "accent"), t(" · ", "dim"), t("projects", "accent"), t(" · ", "dim"), t("sudo hire-me", "accent")),
    blank(),
  ];
}

export const QUICK_CHIPS = ["help", "whoami", "projects", "skills", "contact", "sudo hire-me"];

export { ACCENT };
