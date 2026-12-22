import type { ShareCard } from "@/lib/article-social-image";
import { getProjectBySlug, type Project } from "@/lib/content";

const KIND_LABELS: Record<Project["kind"], string> = {
  oss: "Open source",
  product: "Product",
  research: "Research",
  "rust-port": "Rust port",
};

/** Undefined for a slug that isn't a project, so the route can answer 404. */
export function projectCard(slug: string): ShareCard | undefined {
  const project = getProjectBySlug(slug);
  return (
    project && {
      kicker: KIND_LABELS[project.kind],
      title: project.name,
      description: project.short || project.description,
    }
  );
}
