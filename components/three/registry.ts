/**
 * ============================================================
 *  3D SCENE REGISTRY  —  pick which model lives where
 * ============================================================
 *
 * Every section that renders 3D is listed below. Change `model`
 * to any key in `MODEL_KEYS` to swap what's rendered there.
 * Set `enabled: false` to render nothing at all for that section.
 *
 * Examples
 *   about:   "orbits"   → floating rings + core + satellites
 *   skills:  "network"  → node-link graph
 *   projects:"cubes"    → project tile stack
 *
 * You can also fine-tune the shader palette per section with
 * `colors: { a, b, c }` (primary / secondary / accent).
 */

export const MODEL_KEYS = [
  "orbits",   // concentric rotating rings + icosahedron core + satellites
  "network",  // node graph with connecting lines (systems / API vibes)
  "cubes",    // floating, layered project tiles
  "knot",     // the hero torus-knot shader knot (reusable anywhere)
  "particles",// volumetric particle spiral
] as const;

export type ModelKey = (typeof MODEL_KEYS)[number];

export type SceneConfig = {
  enabled: boolean;
  model: ModelKey;
  /** show the tiny switcher UI under the canvas (dev aid — set false for prod) */
  showSwitcher?: boolean;
  colors?: { a: string; b: string; c: string };
};

export const sceneConfig: Record<string, SceneConfig> = {
  about: {
    enabled: true,
    model: "orbits",
    showSwitcher: true,
    colors: { a: "#4f46e5", b: "#22d3ee", c: "#f472b6" },
  },
  experience: {
    enabled: true,
    model: "network",
    showSwitcher: true,
    colors: { a: "#6366f1", b: "#22d3ee", c: "#f472b6" },
  },
  projects: {
    enabled: true,
    model: "cubes",
    showSwitcher: true,
    colors: { a: "#f472b6", b: "#818cf8", c: "#22d3ee" },
  },
  expertise: {
    enabled: true,
    model: "particles",
    showSwitcher: true,
    colors: { a: "#22d3ee", b: "#6366f1", c: "#f472b6" },
  },
  skills: {
    enabled: false,
    model: "orbits",
    showSwitcher: false,
  },
  contact: {
    enabled: false,
    model: "network",
    showSwitcher: false,
  },
};

/** Human labels shown in the switcher chip row */
export const MODEL_LABELS: Record<ModelKey, string> = {
  orbits: "Orbits",
  network: "Network",
  cubes: "Cubes",
  knot: "Knot",
  particles: "Particles",
};
