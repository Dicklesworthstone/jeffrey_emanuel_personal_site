import { WALL, renderShareCard, shareCardSize } from "@/lib/article-social-image";
import { featuredSites, heroContent } from "@/lib/content";

export const alt = `Jeffrey Emanuel: ${heroContent.title}`;
export const size = shareCardSize;
export const contentType = "image/png";

export default function Image() {
  return renderShareCard({
    kicker: `${featuredSites.length} live sites`,
    title: heroContent.title,
    description: "Databases, robots, sheet music, finance and the tools behind them. Available for consulting.",
    image: WALL,
  });
}
