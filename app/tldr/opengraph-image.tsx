import { renderShareCard, shareCardSize } from "@/lib/article-social-image";
import { tldrFlywheelTools } from "@/lib/content";

export const alt = "TL;DR: The Agentic Coding Flywheel, by Jeffrey Emanuel";
export const size = shareCardSize;
export const contentType = "image/png";

export default function Image() {
  return renderShareCard({
    kicker: "TL;DR",
    title: "The Agentic Coding Flywheel",
    description: `${tldrFlywheelTools.length} open-source tools for running many AI coding agents at once. Each one makes the others more useful.`,
  });
}
