import { WALL, renderShareCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "Projects by Jeffrey Emanuel: open-source AI and development tools";
export const size = shareCardSize;
export const contentType = "image/png";

export default function Image() {
  return renderShareCard({
    kicker: "Projects",
    title: "Open-source tools for running AI coding agents",
    description: "Plus research papers, protocols, and products: the full catalog, with live demos.",
    image: WALL,
  });
}
