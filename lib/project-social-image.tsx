import { art, type ShareCard } from "@/lib/article-social-image";
import { getProjectBySlug } from "@/lib/content";

/** Every project with a page of its own. `line` is shorter than the project's own blurb, to be read at card size. */
const PROJECT_CARDS: Record<string, { picture: string; line: string }> = {
  "agentic-coding-flywheel-setup": {
    picture: "flywheel",
    line: "One command sets up a complete environment for coding agents.",
  },
  "beads-rust": { picture: "beads", line: "A fast, local-first issue tracker for git repos." },
  "beads-viewer": { picture: "beads", line: "Graph analytics for your agents' tasks, in the terminal." },
  cass: { picture: "card-catalogue", line: "Search your past sessions from every coding agent at once." },
  "cass-memory-system": { picture: "elephant", line: "Memory that lasts between sessions, for coding agents." },
  "destructive-command-guard": { picture: "wrecking-ball", line: "Stops AI coding agents from running destructive commands." },
  frankentui: { picture: "typewriter", line: "A small, fast terminal UI engine written in Rust." },
  "mcp-agent-mail": { picture: "mail", line: "Gmail for your coding agents." },
  "meta-skill": { picture: "toolbox", line: "Manage all your AI agents' skills in one place." },
  "named-tmux-manager": { picture: "switchboard", line: "Run Claude Code, Codex, and Gemini agents side by side." },
  "simultaneous-launch-button": { picture: "two-keys", line: "A dangerous command runs only when two agents agree." },
  "ultimate-bug-scanner": { picture: "beetle", line: "One scanner for many languages, tuned for AI coding agents." },
};

/** Undefined for a slug that has no card, so the route can answer 404. */
export function projectCard(slug: string): ShareCard | undefined {
  const project = getProjectBySlug(slug);
  const card = Object.hasOwn(PROJECT_CARDS, slug) ? PROJECT_CARDS[slug] : undefined;
  if (!project || !card) return undefined;
  return {
    kicker: project.badge?.endsWith(" stars") ? `Open source · ${project.badge}` : "Open source",
    title: project.name,
    description: card.line,
    picture: art(card.picture),
  };
}
