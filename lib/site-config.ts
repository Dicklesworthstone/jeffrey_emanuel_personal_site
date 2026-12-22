// Site chrome config (identity + nav). lib/content.ts re-exports everything
// here, so `import { siteConfig, navItems } from "@/lib/content"` still works
// and AGENTS.md's "content lives in lib/content.ts" holds. The split exists as
// a bundle boundary: the root-layout chrome (site-header, site-footer,
// use-keyboard-shortcuts) imports from THIS module so every route no longer
// pulls the ~43 KB gz content chunk. Keep this file dependency-free (no imports
// from ./content) to avoid a cycle that would re-merge the chunks.

export const siteConfig = {
  name: "Jeffrey Emanuel",
  title: "Jeffrey Emanuel: Agentic Coding Tooling, AI Infrastructure & Markets",
  description:
    "Founder & CEO of Lumera Network. Creator of the Agentic Coding Tooling Flywheel, a self-reinforcing ecosystem of 14 core tools (MCP Agent Mail, Beads Viewer, CASS, and more) that transform how AI coding agents collaborate. Builder of the FrankenSuite: clean-room Rust reimplementations of foundational software (SQLite, Redis, NumPy, SciPy, PyTorch, and more). 220+ open-source projects with 34,000+ GitHub stars.",
  email: "jeffreyemanuel@gmail.com",
  location: "",
  social: {
    x: "https://x.com/doodlestein",
    github: "https://github.com/Dicklesworthstone",
    linkedin: "https://www.linkedin.com/in/jeffreyemanuel",
  },
  features: {
    // Buttondown list 'jeffreyemanuel' returned 404 on 2026-08-28; re-enable once a real list exists
    newsletter: false,
  },
} satisfies {
  name: string;
  title: string;
  description: string;
  email: string;
  location: string;
  social: { x: string; github: string; linkedin: string };
  features: { newsletter: boolean };
};

/**
 * The three things on this site you can pay for that aren't consulting. Lives
 * here (not lib/content.ts) because the footer on every route lists them.
 *
 * Facts come from each product's own public site; keep them checkable there.
 * Links are deliberately bare URLs with `rel="noopener"` and no `noreferrer`,
 * so each product's analytics can see the visit came from this site.
 */
export type Product = {
  id: "jeffreys-skills" | "midas-edge" | "quartertone";
  name: string;
  domain: string;
  href: string;
  /** Who it's for, in a few words. */
  audience: string;
  headline: string;
  description: string;
  points: string[];
  price: string;
  cta: string;
  secondary: { label: string; href: string };
  image: { src: string; width: number; height: number; alt: string };
  /** The product's own site colours, used in both themes so the jump there feels like one step. */
  look: { panel: string; button: string; buttonText: string };
};

export const products: Product[] = [
  {
    id: "jeffreys-skills",
    name: "Jeffrey's Skills.md",
    domain: "jeffreys-skills.md",
    href: "https://jeffreys-skills.md/",
    audience: "For people who work with coding agents",
    headline: "Skills for agents that do serious work",
    description:
      "A curated catalog for Claude, ChatGPT, Codex, Cursor and other agents, covering code review, testing, debugging, docs and more. Install the jsm CLI with one command and your skills follow you across machines.",
    points: ["130+ skills, new ones every week", "Offline search in the jsm CLI", "Cancel anytime"],
    price: "$20 a month",
    cta: "Browse the skills",
    secondary: { label: "See pricing", href: "https://jeffreys-skills.md/pricing" },
    image: {
      src: "/products/jeffreys-skills.webp",
      width: 1280,
      height: 800,
      alt: "The Jeffrey's Skills.md catalog, showing skill cards for AI coding agents",
    },
    look: { panel: "#1b3fd6", button: "#ffffff", buttonText: "#10247d" },
  },
  {
    id: "midas-edge",
    name: "Midas Edge",
    domain: "midas-edge.com",
    href: "https://midas-edge.com/",
    audience: "For people who pick their own stocks",
    headline: "How much of your return was really you?",
    description:
      "Hedge funds separate a manager's stock picks from market and style bets. Midas Edge runs the same split on your brokerage account, over a read-only connection that can never trade or move money.",
    points: ["Read-only brokerage connection", "Compare against 13F filers", "Try the demo without signing up"],
    price: "Free while in beta",
    cta: "Join the beta",
    secondary: { label: "Open the demo", href: "https://midas-edge.com/demo/portfolio" },
    image: {
      src: "/products/midas-edge.webp",
      width: 1280,
      height: 800,
      alt: "A Midas Edge demo account's return, split into market, sector and stock-picking parts",
    },
    look: { panel: "#0b4a43", button: "#f0c35a", buttonText: "#2a1d00" },
  },
  {
    id: "quartertone",
    name: "QuarterTone",
    domain: "quartertone.ai",
    href: "https://quartertone.ai/",
    audience: "For ensembles, arrangers and teachers",
    headline: "From faded print to every part on the stand",
    description:
      "Say what you need and who is playing, in plain English. QuarterTone sends back an engraved score, fitted to the players you have, and a part for each of them.",
    points: ["Engraved scores and parts", "Arrangements for the players you have", "Your uploads are never used for training"],
    price: "From $20 a month",
    cta: "Start a score",
    secondary: { label: "See examples", href: "https://quartertone.ai/examples" },
    image: {
      src: "/products/quartertone.webp",
      width: 1280,
      height: 800,
      alt: "QuarterTone's home page, with an old printed score beside the newly engraved score and an oboe part",
    },
    look: { panel: "#a8391f", button: "#fff1dc", buttonText: "#5c1c0d" },
  },
];

export type NavItem = { href: string; label: string };

/** The desktop header bar: the short list that leads to revenue, in that order. */
export const headerNavItems: NavItem[] = [
  { href: "/consulting", label: "Consulting" },
  { href: "/#products", label: "Products" },
  { href: "/projects", label: "Projects" },
  { href: "/tldr", label: "Flywheel" },
  { href: "/writing", label: "Writing" },
  { href: "/about", label: "About" },
];

/** Every top-level page: footer, sitemap, palette, 1-8 shortcuts. */
export const navItems: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/consulting", label: "Consulting" },
  { href: "/projects", label: "Projects" },
  { href: "/tldr", label: "Flywheel" },
  { href: "/writing", label: "Writing" },
  { href: "/media", label: "Media" },
  { href: "/contact", label: "Contact" },
];

/** The phone menu: the header's list plus the pages the header leaves out. */
export const mobileNavItems: NavItem[] = [
  { href: "/", label: "Home" },
  ...headerNavItems,
  { href: "/media", label: "Media" },
  { href: "/contact", label: "Contact" },
];
