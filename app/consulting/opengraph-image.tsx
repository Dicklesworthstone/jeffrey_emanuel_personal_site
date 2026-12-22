import { PORTRAIT, renderShareCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "Consulting with Jeffrey Emanuel: AI agents for hedge funds, PE firms, and allocators";
export const size = shareCardSize;
export const contentType = "image/png";

export default function Image() {
  return renderShareCard({
    kicker: "Consulting",
    title: "Put AI agents to work at your fund",
    description: "For hedge funds, multi-manager platforms, PE firms, and large allocators.",
    image: PORTRAIT,
  });
}
