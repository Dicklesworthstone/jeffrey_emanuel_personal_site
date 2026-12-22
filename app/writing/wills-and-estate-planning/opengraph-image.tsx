import { renderInteractiveArticleCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "An AI Skill for Wills & Estate Planning | Jeffrey Emanuel";
export const size = shareCardSize;
export const contentType = "image/png";

export default function Image() {
  return renderInteractiveArticleCard("wills-and-estate-planning");
}
