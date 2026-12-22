import { renderInteractiveArticleCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "RaptorQ: The Black Magic of Liquid Data | Jeffrey Emanuel";
export const size = shareCardSize;
export const contentType = "image/jpeg";

export default function Image() {
  return renderInteractiveArticleCard("raptorq");
}
