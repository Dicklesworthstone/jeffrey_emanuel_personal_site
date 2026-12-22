import { renderInteractiveArticleCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "The Incredible Magic of CMA-ES | Jeffrey Emanuel";
export const size = shareCardSize;
export const contentType = "image/jpeg";

export default function Image() {
  return renderInteractiveArticleCard("cmaes_explainer");
}
