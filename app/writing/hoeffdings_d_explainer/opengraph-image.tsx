import { renderInteractiveArticleCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "My Favorite Statistical Measure: Hoeffding's D | Jeffrey Emanuel";
export const size = shareCardSize;
export const contentType = "image/jpeg";

export default function Image() {
  return renderInteractiveArticleCard("hoeffdings_d_explainer");
}
