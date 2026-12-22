import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { catalog, type Project } from "@/lib/content";

export const metadata: Metadata = {
  title: "Projects: Industry Engines & AI Agent Tools | Jeffrey Emanuel",
  description:
    "Open-source engines for mining, accounting, forestry and other industries, the Agentic Coding Flywheel for running AI coding agents, and fast developer tools in Rust.",
  alternates: {
    canonical: "/projects",
  },
};

// Map project kinds to Schema.org application categories
function getApplicationCategory(kind: string, tags: string[]): string {
  if (tags.includes("Agents") || tags.includes("MCP")) return "DeveloperApplication";
  if (tags.includes("Search")) return "UtilitiesApplication";
  if (tags.includes("Education")) return "EducationalApplication";
  if (tags.includes("Finance")) return "FinanceApplication";
  if (kind === "research") return "EducationalApplication";
  return "DeveloperApplication";
}

// Map project to operating system based on tags
function getOperatingSystem(tags: string[]): string {
  if (tags.includes("WASM")) return "Web Browser";
  if (tags.includes("Windows") || tags.includes("NTFS")) return "Windows";
  if (tags.includes("Linux") || tags.includes("WSL")) return "Linux";
  return "Cross-platform";
}

// Map project to programming language based on tags
function getProgrammingLanguage(tags: string[]): string | undefined {
  const langMap: Record<string, string> = {
    "Rust": "Rust",
    "Python": "Python",
    "Go": "Go",
    "TypeScript": "TypeScript",
    "JAX": "Python",
    "PyTorch": "Python",
  };
  for (const tag of tags) {
    if (langMap[tag]) return langMap[tag];
  }
  return undefined;
}

// Extract star count from badge if present
function extractStarCount(badge?: string): number | undefined {
  if (!badge) return undefined;
  const match = badge.match(/([\d,.]+)\s*([KkMm])?\+?\s*stars?/i);
  if (!match) return undefined;

  const base = parseFloat(match[1].replace(/,/g, ""));
  if (!Number.isFinite(base)) return undefined;

  const unit = match[2]?.toLowerCase();
  const multiplier = unit === "k" ? 1_000 : unit === "m" ? 1_000_000 : 1;
  return Math.round(base * multiplier);
}

// Generate SoftwareApplication schema for a project
function generateSoftwareApplicationSchema(project: Project) {
  const stars = extractStarCount(project.badge);
  const programmingLanguage = getProgrammingLanguage(project.tags);

  const schema: Record<string, unknown> = {
    "@type": "SoftwareApplication",
    "name": project.name,
    // The line the page shows, so the markup never says more than a visitor can read.
    "description": project.short,
    "url": project.href,
    "applicationCategory": getApplicationCategory(project.kind, project.tags),
    "operatingSystem": getOperatingSystem(project.tags),
    "author": {
      "@type": "Person",
      "name": "Jeffrey Emanuel",
      "url": "https://jeffreyemanuel.com",
    },
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD",
    },
  };

  if (programmingLanguage) {
    schema["programmingLanguage"] = programmingLanguage;
  }

  // GitHub stars are a like/bookmark count, not reviews, so they are exposed
  // as an InteractionCounter (never as an AggregateRating, which would be a
  // fabricated review score).
  if (stars && stars > 0) {
    schema["interactionStatistic"] = {
      "@type": "InteractionCounter",
      "interactionType": "https://schema.org/LikeAction",
      "userInteractionCount": stars,
    };
  }

  return schema;
}

/**
 * Metadata and structured data for the index page, which is a client component.
 * The (index) group keeps both off the /projects/[slug] pages.
 */
export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  // Filter for software projects (oss, product, and rust-port kinds)
  const softwareProjects = catalog.filter(
    (p) => p.kind === "oss" || p.kind === "product" || p.kind === "rust-port"
  );

  // Generate ItemList schema with all software applications
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Jeffrey Emanuel's Software Projects",
    "description": "Open source software: engines for individual industries, tools for AI coding agents, and developer utilities.",
    "numberOfItems": softwareProjects.length,
    "itemListElement": softwareProjects.map((project, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "item": generateSoftwareApplicationSchema(project),
    })),
  };

  return (
    <>
      <JsonLd data={itemListSchema} />
      {children}
    </>
  );
}
