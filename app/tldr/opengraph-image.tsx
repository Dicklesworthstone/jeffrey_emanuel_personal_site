import { art, renderShareCard, shareCardSize } from "@/lib/article-social-image";
import { tldrFlywheelTools } from "@/lib/content";

export const alt = "TL;DR: The Agentic Coding Flywheel, by Jeffrey Emanuel";
export const size = shareCardSize;
export const contentType = "image/jpeg";

export default function Image() {
  return renderShareCard({
    kicker: "TL;DR",
    title: "The Agentic Coding Flywheel",
    description: `${tldrFlywheelTools.length} open-source tools for running many AI coding agents at once.`,
    picture: art("flywheel"),
  });
}
