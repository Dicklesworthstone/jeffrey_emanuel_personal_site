import { PORTRAIT, renderShareCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "About Jeffrey Emanuel: from hedge funds to AI agent infrastructure";
export const size = shareCardSize;
export const contentType = "image/png";

export default function Image() {
  return renderShareCard({
    kicker: "About",
    title: "From hedge funds to AI agent infrastructure",
    description: "A decade underwriting businesses, now building the tools that let AI coding agents work together.",
    image: PORTRAIT,
  });
}
