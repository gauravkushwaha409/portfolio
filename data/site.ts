export const profile = {
  name: "Gaurav Kushwaha",
  role: "Full-Stack Software Engineer",
  tagline: "I build scalable, real-time web products — from database schema to AI-powered features.",
  location: "Nepal · Remote-friendly",
  yearsExperience: "3",
  email: "dev.gaurav409@gmail.com",
  github: "https://github.com/gauravkushwaha409",
  resume: "/Gaurav-Kushwaha-Resume.pdf",
  socials: [
    { label: "GitHub", href: "https://github.com/gauravkushwaha409", handle: "@gauravkushwaha409" },
  ],
  stats: [
    { value: "3", suffix: "yrs", label: "Shipping production software" },
    { value: "8", suffix: "+", label: "Products & platforms built" },
    { value: "2", suffix: "", label: "Product companies" },
    { value: "BCA", suffix: "", label: "Tribhuvan University, 2025" },
  ],
};

export const navLinks = [
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Expertise", href: "#expertise" },
  { label: "Work", href: "#work" },
  { label: "Skills", href: "#skills" },
  { label: "Terminal", href: "#terminal" },
  { label: "Contact", href: "#contact" },
];

export const marqueeItems = [
  "TypeScript",
  "Next.js",
  "React",
  "NestJS",
  "Express",
  "PostgreSQL",
  "MongoDB",
  "Redis",
  "Supabase",
  "TanStack Query",
  "WebSockets",
  "Kafka",
  "OpenRouter",
  "RAG",
  "Docker",
  "Nginx",
  "Turborepo",
];

export const about = {
  kicker: "About me",
  heading: "Engineer by craft, product thinker by habit.",
  paragraphs: [
    "I'm Gaurav — a full-stack software engineer with 3 years of experience building web products with React, Next.js, Express and NestJS. I work across the whole stack, from database design to the final pixel.",
    "I design scalable, performant applications in monorepo architectures to maximise code reuse and maintainability, and I build real-time systems with WebSockets, SSE and Kafka.",
    "Lately I've been integrating generative AI into products — calling LLMs through OpenRouter and building retrieval-augmented generation (RAG) pipelines that ground answers in real data. I care about performance, code splitting, and SOLID, DRY and KISS principles.",
  ],
  facts: [
    { label: "Based in", value: "Nepal (UTC+5:45)" },
    { label: "Focus", value: "Full-stack · Realtime · Generative AI" },
    { label: "Education", value: "BCA, Tribhuvan University (2021 – 2025)" },
  ],
};

export type Experience = {
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  stack: string[];
};

export const experiences: Experience[] = [
  {
    company: "Bramhabyte Lab",
    role: "Full-Stack Software Engineer",
    period: "Feb 2026 — Present",
    location: "SaaS",
    summary:
      "Building Chatboq, a SaaS messaging and CRM platform with real-time chat and AI-driven automation.",
    highlights: [
      "Built the Chatboq messaging platform with WebSockets and SSE, powering an embeddable chat widget, automated AI response flows and real-time agent notifications.",
      "Designed a unified CRM dashboard with automated engagement triggers, visitor profiling, conversation management and AI-driven workflow automation to convert chat leads.",
      "Optimised routing and state synchronisation with TanStack Query/Router in a Turborepo monorepo, reducing initial page load time.",
    ],
    stack: ["React", "TypeScript", "TanStack Query", "WebSockets", "SSE", "Turborepo"],
  },
  {
    company: "Dome Infosys",
    role: "Full-Stack Software Engineer",
    period: "Feb 2024 — Jan 2026",
    location: "E-Commerce & client platforms",
    summary:
      "Delivered e-commerce, enterprise, education and healthcare platforms for clients.",
    highlights: [
      "Built a consumer storefront and vendor/admin portal with Next.js and Tailwind CSS, using SSR, Supabase for database and auth, and image optimisation for fast checkouts.",
      "Developed a manpower management system for workforce tracking, shift scheduling, staff allocation and operational reporting.",
      "Built a multi-role school management system (web and mobile) for super admins, teachers, parents and students — attendance, grading, fees and communication.",
      "Designed a secure healthcare CRM using Supabase Edge Functions for serverless logic, with REST APIs documented via OpenAPI/Swagger.",
      "Designed and built responsive, SEO-optimised portfolio websites with Next.js for brand products and client achievements.",
    ],
    stack: ["Next.js", "Tailwind CSS", "Supabase", "PostgreSQL", "OpenAPI", "Express"],
  },
];

export type Project = {
  index: string;
  title: string;
  description: string;
  tags: string[];
  metric: { value: string; label: string };
  /** short label shown in the card footer, e.g. "SaaS product" */
  kind: string;
  /** live URL — the "Live demo" link is hidden when omitted */
  href?: string;
  /** source URL — the "Source" link is hidden when omitted */
  repo?: string;
  accent: string;
  featured?: boolean;
};

export const projects: Project[] = [
  {
    index: "01",
    title: "Chatboq",
    description:
      "SaaS messaging platform with an embeddable chat widget, automated AI response flows, real-time agent notifications and a unified CRM dashboard.",
    tags: ["React", "WebSockets", "SSE", "TanStack Query", "Turborepo", "AI"],
    metric: { value: "WS + SSE", label: "real-time transport" },
    kind: "SaaS product",
    accent: "#6366f1",
    featured: true,
  },
  {
    index: "02",
    title: "E-Commerce & Vendor Portal",
    description:
      "Consumer storefront plus vendor/admin portal with server-side rendering, Supabase auth and database, and optimised product imagery for fast checkouts.",
    tags: ["Next.js", "Tailwind CSS", "Supabase", "SSR"],
    metric: { value: "SSR", label: "Next.js storefront" },
    kind: "Client work",
    accent: "#22d3ee",
    featured: true,
  },
  {
    index: "03",
    title: "School Management System",
    description:
      "Multi-role education platform with web and mobile interfaces for super admins, teachers, parents and students — attendance, grading, fees and messaging.",
    tags: ["Next.js", "TypeScript", "PostgreSQL", "REST"],
    metric: { value: "4", label: "user roles" },
    kind: "Client work",
    accent: "#f472b6",
  },
  {
    index: "04",
    title: "Healthcare CRM",
    description:
      "Secure patient and resource management platform with serverless logic on Supabase Edge Functions and REST APIs documented with OpenAPI/Swagger.",
    tags: ["Supabase", "Edge Functions", "OpenAPI", "PostgreSQL"],
    metric: { value: "OpenAPI", label: "documented REST" },
    kind: "Client work",
    accent: "#a78bfa",
  },
  {
    index: "05",
    title: "Manpower Management System",
    description:
      "Enterprise resource platform for workforce tracking, shift scheduling, staff allocation and operational reporting across large teams.",
    tags: ["Next.js", "Express", "PostgreSQL", "TypeScript"],
    metric: { value: "ERP", label: "workforce platform" },
    kind: "Client work",
    accent: "#34d399",
  },
  {
    index: "06",
    title: "Zyronode",
    description:
      "Real-time chat application on NestJS with a modular monolithic architecture and WebSockets, built for low-latency messaging and many concurrent connections.",
    tags: ["NestJS", "WebSockets", "TypeScript", "Modular monolith"],
    metric: { value: "NestJS", label: "modular monolith" },
    kind: "Side project",
    accent: "#fbbf24",
  },
];

export type SkillGroup = {
  title: string;
  icon: string;
  items: { name: string; level: number }[];
};

export const skillGroups: SkillGroup[] = [
  {
    title: "Frontend",
    icon: "layers",
    items: [
      { name: "React / Next.js", level: 92 },
      { name: "TypeScript / JavaScript (ES6+)", level: 90 },
      { name: "Tailwind CSS", level: 92 },
      { name: "TanStack Query / Router", level: 88 },
      { name: "Redux / Zustand / Context", level: 86 },
    ],
  },
  {
    title: "Backend & Data",
    icon: "server",
    items: [
      { name: "NestJS / Express", level: 88 },
      { name: "PostgreSQL / Supabase", level: 86 },
      { name: "MongoDB", level: 80 },
      { name: "Redis", level: 78 },
      { name: "WebSockets / SSE / Kafka", level: 84 },
    ],
  },
  {
    title: "Platform & AI",
    icon: "cloud",
    items: [
      { name: "Docker / Docker Compose", level: 84 },
      { name: "Linux / Nginx / Bash", level: 82 },
      { name: "CI/CD & multi-env deploys", level: 78 },
      { name: "GenAI via OpenRouter", level: 80 },
      { name: "RAG pipelines", level: 76 },
    ],
  },
];

export const contact = {
  kicker: "Contact",
  heading: "Let's build something that ships.",
  blurb:
    "I'm open to full-stack roles and interesting freelance builds — especially real-time and AI-powered products. Tell me what you're working on.",
};

/* ------------------------------------------------------------------ */
/*  EXPERTISE — the detailed "what I'm actually good at" section      */
/* ------------------------------------------------------------------ */

export type Expertise = {
  id: string;
  index: string;
  title: string;
  tagline: string;
  summary: string;
  /** proofs of depth — concrete, measurable statements */
  capabilities: string[];
  /** the specific tools/methods inside this discipline */
  stack: { name: string; note: string }[];
  /** headline proficiency 0-100 */
  level: number;
  years: string;
  /** accent used for the card + bar */
  accent: string;
  /** short label for the little icon glyph */
  glyph: "frontend" | "backend" | "data" | "platform" | "realtime" | "ai";
};

export const expertise: Expertise[] = [
  {
    id: "frontend",
    index: "01",
    title: "Frontend Architecture",
    tagline: "Interfaces that feel instant and stay maintainable.",
    summary:
      "I build React and Next.js applications that stay fast as they grow — with deliberate state management, code splitting and shared packages in a monorepo.",
    capabilities: [
      "Next.js with SSR, image optimisation and SEO for storefronts and marketing sites.",
      "Server-state with TanStack Query/Router; client state with Redux, Zustand or Context where each fits.",
      "Performance work: code splitting, route-level loading and smaller initial bundles.",
      "Monorepo (Turborepo) packages for shared UI and logic across apps.",
    ],
    stack: [
      { name: "React", note: "hooks, composition" },
      { name: "Next.js", note: "SSR, App Router, SEO" },
      { name: "TypeScript", note: "strict, typed contracts" },
      { name: "TanStack Query", note: "server-state, caching" },
      { name: "Tailwind CSS", note: "responsive design systems" },
    ],
    level: 92,
    years: "3 yrs",
    accent: "#6366f1",
    glyph: "frontend",
  },
  {
    id: "backend",
    index: "02",
    title: "Backend & API Design",
    tagline: "Clean services with documented contracts.",
    summary:
      "Node.js services in Express and NestJS, structured as modular monoliths with clear boundaries and APIs documented through OpenAPI/Swagger.",
    capabilities: [
      "NestJS modular monoliths: modules, providers and clean backend design patterns.",
      "REST APIs documented with OpenAPI/Swagger so frontend teams can integrate without guesswork.",
      "Serverless logic with Supabase Edge Functions; Supabase auth and Postgres.",
      "Role-based access for multi-role platforms (admins, staff, parents, students).",
    ],
    stack: [
      { name: "NestJS", note: "modular monolith" },
      { name: "Express", note: "REST services" },
      { name: "OpenAPI / Swagger", note: "documented contracts" },
      { name: "Supabase", note: "auth, edge functions" },
      { name: "PostgreSQL", note: "relational modelling" },
    ],
    level: 88,
    years: "3 yrs",
    accent: "#22d3ee",
    glyph: "backend",
  },
  {
    id: "ai",
    index: "03",
    title: "Generative AI & RAG",
    tagline: "LLM features grounded in real data.",
    summary:
      "I integrate large language models into products through OpenRouter and build retrieval-augmented generation (RAG) pipelines so answers come from the product's own data.",
    capabilities: [
      "LLM integration through OpenRouter: one API across many models, with model choice per task.",
      "RAG pipelines: document chunking, embeddings, vector search and context assembly for grounded answers.",
      "AI response flows in chat products: automated replies, hand-off to human agents and workflow triggers.",
      "Streaming model output to the UI with SSE for responsive chat experiences.",
    ],
    stack: [
      { name: "OpenRouter", note: "multi-model LLM access" },
      { name: "RAG", note: "retrieve, then generate" },
      { name: "Embeddings", note: "semantic search" },
      { name: "SSE", note: "streamed responses" },
      { name: "MCP / Claude Code", note: "AI-assisted tooling" },
    ],
    level: 80,
    years: "1+ yr",
    accent: "#f472b6",
    glyph: "ai",
  },
  {
    id: "realtime",
    index: "04",
    title: "Realtime Systems",
    tagline: "State that stays true across every open tab.",
    summary:
      "Chat widgets, live agent notifications and messaging — built with WebSockets, SSE and Kafka, with reconnection and concurrency handled properly.",
    capabilities: [
      "Embeddable chat widget and agent inbox over WebSockets and SSE.",
      "Real-time notifications for agents and users across sessions.",
      "Low-latency messaging with many concurrent client connections (Zyronode).",
      "Event-driven messaging with Kafka between services.",
    ],
    stack: [
      { name: "WebSockets", note: "bi-directional chat" },
      { name: "SSE", note: "one-way streams" },
      { name: "Kafka", note: "event messaging" },
      { name: "Redis", note: "cache, pub/sub" },
      { name: "NestJS Gateways", note: "socket handling" },
    ],
    level: 84,
    years: "2 yrs",
    accent: "#34d399",
    glyph: "realtime",
  },
  {
    id: "data",
    index: "05",
    title: "Data & Caching",
    tagline: "Fast queries are a product feature.",
    summary:
      "Relational and document data modelling with PostgreSQL, MongoDB and Supabase, with Redis caching where it pays off.",
    capabilities: [
      "Schema design for e-commerce, school, healthcare and workforce domains.",
      "PostgreSQL via Supabase with auth and row-level access.",
      "MongoDB for flexible, document-shaped data.",
      "Redis for caching and fast lookups.",
    ],
    stack: [
      { name: "PostgreSQL", note: "relational modelling" },
      { name: "Supabase", note: "managed Postgres + auth" },
      { name: "MongoDB", note: "document data" },
      { name: "Redis", note: "caching" },
      { name: "OpenAPI", note: "data contracts" },
    ],
    level: 84,
    years: "3 yrs",
    accent: "#fbbf24",
    glyph: "data",
  },
  {
    id: "platform",
    index: "06",
    title: "Platform & Linux",
    tagline: "Deploys should be boring.",
    summary:
      "I set up the servers, containers and pipelines that take code to production across multiple environments.",
    capabilities: [
      "Docker and Docker Compose for local and production environments.",
      "Nginx and reverse proxies in front of Node.js services.",
      "CI/CD with multi-environment deployment setups.",
      "Linux administration: Ubuntu/Debian, systemd, SSH, cron and Bash scripting.",
    ],
    stack: [
      { name: "Docker", note: "containers, compose" },
      { name: "Nginx", note: "reverse proxy" },
      { name: "CI/CD", note: "multi-env deploys" },
      { name: "Linux", note: "systemd, cron, SSH" },
      { name: "Git / GitHub", note: "version control" },
    ],
    level: 82,
    years: "3 yrs",
    accent: "#a78bfa",
    glyph: "platform",
  },
];

/** quick "principles" strip under the expertise grid */
export const principles = [
  {
    title: "SOLID, DRY, KISS",
    body: "Simple code with clear responsibilities is easier to change, test and hand over.",
  },
  {
    title: "Reuse through monorepos",
    body: "Shared packages in a Turborepo monorepo keep UI and logic consistent across apps.",
  },
  {
    title: "Performance is a feature",
    body: "Code splitting, SSR and caching so pages load fast on real devices.",
  },
  {
    title: "Own the whole slice",
    body: "Schema → API → state → pixels → deploy. I see features through to real users.",
  },
];
