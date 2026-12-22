import { PORTRAIT, renderShareCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "Consulting with Jeffrey Emanuel: AI agents for hedge funds, PE firms, and allocators";
export const size = shareCardSize;
export const contentType = "image/jpeg";

export default function Image() {
  return renderShareCard({
    kicker: "Consulting",
    title: "AI for people who live inside risk limits",
    description: "I work with hedge funds, multi-manager platforms, PE firms, and large allocators.",
    picture: PORTRAIT,
  });
}
