# Gaurav Kushwaha — Full-Stack Engineer Portfolio

An animated, production-ready developer portfolio built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS**, **GSAP (ScrollTrigger)** and **Three.js** — featuring a custom WebGL hero, scroll-driven storytelling and 60fps micro-interactions.

![Stack](https://img.shields.io/badge/Next.js-16-black) ![Stack](https://img.shields.io/badge/React-19-61dafb) ![Stack](https://img.shields.io/badge/Tailwind-3.4-38bdf8) ![Stack](https://img.shields.io/badge/GSAP-3.12-88ce02) ![Stack](https://img.shields.io/badge/Three.js-r169-white)

---

## ✨ Features

| Area | Details |
| --- | --- |
| **3D Hero** | Custom GLSL shader torus knot (fresnel + iridescent flow), 1,400-point particle field, mouse parallax, scroll-linked camera dolly. Auto-pauses offscreen, disposes cleanly, scales quality down on mobile. |
| **Preloader** | GSAP counter + 3-panel curtain wipe that hands off to the hero timeline. |
| **Smooth scroll** | Dependency-free rAF scroll driver with a shared `window.__scrollTarget()` API; falls back to native on touch / reduced-motion. |
| **GSAP motion** | Masked line reveals, staggered section entrances, scroll-scrubbed timeline rail, animated skill bars, count-up stats, magnetic buttons, 3D tilt project cards. |
| **Design system** | Custom Tailwind theme (ink/panel/brand/ember/flame), fluid `clamp()` typography, film grain, faint grid, glass panels, gradient text. |
| **Sections** | Hero · tech marquee · About + stats · Experience timeline · Expertise · Selected work · Skills · Interactive terminal · Contact · Footer. |
| **Extras** | Custom cursor (desktop), scroll progress bar, copy-email toast, downloadable résumé, mobile nav sheet, `prefers-reduced-motion` support. |

---

## 🚀 Run locally

```bash
pnpm install
pnpm dev           # http://localhost:3000
```

Lint and production build:

```bash
pnpm lint
pnpm build && pnpm start
```

> Requires Node 20.9+ (Next.js 16 minimum).

---

## 🗂 Project structure

```
.
├── app/
│   ├── layout.tsx          # fonts (Space Grotesk / Inter / JetBrains Mono), metadata
│   ├── page.tsx            # section composition
│   └── globals.css         # Tailwind layers + design tokens + utilities
├── components/
│   ├── HeroScene.tsx       # Three.js scene (shader knot + particles)
│   ├── Hero.tsx            # intro timeline, parallax, scrim
│   ├── Preloader.tsx       # counter + curtain wipe
│   ├── SmoothScroll.tsx    # rAF smooth-scroll driver
│   ├── Navbar.tsx          # sticky nav + mobile sheet
│   ├── About.tsx           # bio, portrait card, count-up stats
│   ├── Experience.tsx      # scroll-scrubbed timeline
│   ├── Expertise.tsx       # discipline cards + "how I work" principles
│   ├── Projects.tsx        # project grid + mock UI visuals
│   ├── TiltCard.tsx        # 3D hover tilt wrapper
│   ├── Skills.tsx          # animated proficiency bars
│   ├── TerminalSection.tsx # terminal section layout + side cards
│   ├── Terminal.tsx        # interactive terminal UI
│   ├── Contact.tsx         # CTA + copy email + résumé
│   ├── Footer.tsx
│   ├── Magnetic.tsx        # magnetic hover buttons
│   ├── RevealHeading.tsx   # word-level masked heading reveal
│   ├── CustomCursor.tsx
│   ├── ScrollProgress.tsx
│   ├── Marquee.tsx
│   └── three/              # reusable Three.js models, registry and canvas
├── lib/
│   ├── gsap.ts             # GSAP + ScrollTrigger registration, reduced-motion helper
│   ├── scrollTo.ts         # anchor helper wired to the scroll driver
│   └── terminal.ts         # terminal commands and parser
├── data/
│   └── site.ts             # ← ALL CONTENT LIVES HERE (edit this)
└── public/
    └── Gaurav-Kushwaha-Resume.pdf
```

---

## ✏️ Customising it for yourself

**1. Content** — everything is centralised in [`data/site.ts`](data/site.ts):

```ts
export const profile = {
  name: "Your Name",
  role: "Full-Stack Software Engineer",
  email: "you@example.com",
  resume: "/Your-Name-Resume.pdf",
  stats: [ ... ],
  ...
};
```

Update `experiences`, `projects`, `skillGroups`, `expertise`, `principles`, `marqueeItems` and `navLinks` in the same file. A few section intros (hero headline, section blurbs) are written inline in their components.

**2. Résumé** — drop your PDF into `public/` and point `profile.resume` at it.

**3. Colours** — edit the tokens in `tailwind.config.ts` (`brand`, `ember`, `flame`, `ink`, `panel`) and the page background (`--bg`) in `app/globals.css`.

**4. 3D scene** — tweak shader uniforms in `components/HeroScene.tsx`
(`uColorA`, `uColorB`, `uColorC`) or swap the geometry for any other `THREE.*Geometry`.

**5. Metadata / SEO** — update `metadata` in `app/layout.tsx` (title, description, OpenGraph).

---

## ⚡ Performance notes

- Three.js scene **pauses** when scrolled out of view (`IntersectionObserver`) and disposes all GPU resources on unmount.
- Knot segment count, particle count and pixel ratio scale down below 768px.
- Only `three` and `gsap` are runtime deps — no animation framework bloat.
- `prefers-reduced-motion` disables the preloader, smooth scroll, cursor, entrance animations, tilt and magnetic effects, and slows the 3D loops.
- Production build: **~292 kB first-load JS** (Three.js included).

## 🌐 Deploying

Zero-config on **Vercel** — import the repo and deploy. Any Node host works too:

```bash
pnpm build
pnpm start   # serves on :3000
```

---

Built with Next.js · Tailwind CSS · GSAP · Three.js.

---

# 🎛 3D Models & the Expertise section

This build adds **five swappable Three.js models** and a detailed **Expertise** section.

## Where the 3D lives

| Section | File | Default model | How it's used |
| --- | --- | --- | --- |
| Hero | `components/HeroScene.tsx` | _dedicated shader knot_ | full-bleed background |
| About | `components/About.tsx` | **Orbits** | portrait card canvas |
| Experience | `components/Experience.tsx` | **Network** | right-rail accent |
| Expertise | `components/Expertise.tsx` | **Particles** | galaxy backdrop |
| Projects | `components/Projects.tsx` | **Cubes** | behind the header |

## Choosing a model — `components/three/registry.ts`

This is the one file to edit. Every section is a block:

```ts
export const sceneConfig: Record<string, SceneConfig> = {
  about: {
    enabled: true,          // false → no canvas at all
    model: "orbits",        // "orbits" | "network" | "cubes" | "knot" | "particles"
    showSwitcher: false,    // true → dev chip row to preview models
    colors: { a: "#4f46e5", b: "#22d3ee", c: "#f472b6" },
  },
  experience: { enabled: true, model: "network",   showSwitcher: false },
  projects:   { enabled: true, model: "cubes",     showSwitcher: false },
  expertise:  { enabled: true, model: "particles", showSwitcher: false },
};
```

### The five models

| Key | What it is | Vibe |
| --- | --- | --- |
| `orbits` | concentric tilted rings + faceted core + satellites | infrastructure / systems |
| `network` | node-link graph with glowing hubs + pulsing nodes | APIs / services |
| `cubes` | drifting stack of beveled project tiles | portfolio / products |
| `knot` | the hero's iridescent torus knot (reusable) | signature / hero |
| `particles` | spiral galaxy with differential rotation + hot core | scale / data |

### Live switching while you decide

Set `showSwitcher: true` and a **Model** chip row appears under that section's canvas.
Click through all five in place, then:
1. Set the winner in `registry.ts`, and
2. Flip `showSwitcher: false` before deploying.

## Adding your own model

```ts
// components/three/models/torus.ts
import * as THREE from "three";
import type { SceneBuilder } from "./shared-types";

export const buildTorus: SceneBuilder = ({ palette, isSmall }) => {
  const root = new THREE.Group();
  const geo = new THREE.TorusGeometry(1.4, 0.4, 16, 100);
  const mat = new THREE.MeshBasicMaterial({ color: palette.b, wireframe: true });
  const mesh = new THREE.Mesh(geo, mat);
  root.add(mesh);

  return {
    root,
    update: (t, mouse) => { mesh.rotation.x = t * 0.4; mesh.rotation.y = mouse.x; },
    dispose: () => { geo.dispose(); mat.dispose(); },
  };
};
```

Then:
1. Add `"torus"` to `MODEL_KEYS` in `registry.ts`
2. Add a label to `MODEL_LABELS`
3. Register it in `components/three/models/index.ts`

It's instantly selectable from every section.

## Performance guardrails

- **GPU budget:** at most `MAX_LIVE_SCENES` (3) WebGL contexts are alive at once
  (`components/three/ThreeCanvas.tsx`). Sections claim a slot while on screen and
  release it when they scroll away — the rest render a quiet placeholder.
- IntersectionObserver pauses rendering offscreen; everything is disposed on unmount.
- Geometry/particle counts and DPR scale down under 768px.
- `prefers-reduced-motion` slows every loop to a crawl.

## Expertise content — `data/site.ts`

```ts
export const expertise: Expertise[] = [
  {
    id: "frontend",
    title: "Frontend Architecture",
    tagline: "Interfaces that feel instant and look intentional.",
    summary: "...",
    capabilities: ["...", "..."],           // what that means in practice
    stack: [{ name: "React 19", note: "hooks, composition" }],
    level: 95,                               // drives the bar
    years: "3+ yrs",
    accent: "#6366f1",
    glyph: "frontend",                       // frontend|backend|data|platform|realtime|ai
  },
  // ...five more disciplines
];
```

Also edit `principles` just below it for the "How I work" strip.


---

# ⌨️ Interactive Terminal

A real shell in the browser — no server, no dependencies, ~1.5 kB of logic.

**Section:** `#terminal` · **Component:** `components/TerminalSection.tsx` + `components/Terminal.tsx`
**Engine:** `lib/terminal.ts` (pure data + logic, fully typed)

## Commands

| Group | Commands |
| --- | --- |
| **about me** | `whoami` `skills` `expertise` `experience` `projects` `contact` `resume` |
| **work & proof** | `ls` `open <section>` |
| **for fun** | `theme <indigo\|cyan\|pink\|matrix>` `sudo hire-me` `coffee` `matrix` `exit` |
| **terminal** | `help` `history` `clear` |

Aliases: `me`/`about` → `whoami`, `stack`/`tech` → `skills`, `jobs`/`cv` → `experience`,
`work` → `projects`, `email`/`reach` → `contact`, `cls` → `clear`.

## Interaction details

- **Tab** — autocompletes commands, and sub-commands for `open` and `theme`
  (`open exp<Tab>` → `experience`)
- **↑ / ↓** — session history
- **Ctrl+L** — clear · **Ctrl+C** — interrupt
- **Esc** — leave the terminal (Tab on an empty prompt also moves focus on)
- **Unknown commands** suggest the closest match (`hire` → "did you mean sudo hire-me?")
- **Tappable chips** under the terminal so mobile users never have to type
- Several commands **scroll the page** to the relevant section

## Adding a command

Append to the `commands` array in `lib/terminal.ts` — it's automatically picked up
by `help`, Tab-completion and the resolver:

```ts
{
  name: "blog",
  summary: "Open my writing",
  group: "fun",
  run: () => ({
    lines: [L(t("  coming soon", "dim"))],
  }),
}
```

Return shape:

```ts
type CommandResult = {
  lines: Line[];            // styled segments
  navigate?: string;        // "#work" → smooth-scrolls there
  clear?: boolean;          // wipes the scrollback
  effect?: "matrix";        // one-shot visual
};
```

Styling tokens for segments: `dim | text | white | accent | cyan | pink | green | red | yellow | bold | link | heading`.

## Layout note

The terminal scrollback carries `data-native-scroll`, which tells the custom
smooth-scroll driver to **not** hijack wheel events there — so the terminal
scrolls natively while the rest of the page keeps its eased scrolling.
