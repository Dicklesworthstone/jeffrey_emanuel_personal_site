import { renderInteractiveArticleCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "Factor Risk Models and the Hedge Fund Business | Jeffrey Emanuel";
export const size = shareCardSize;
export const contentType = "image/jpeg";

export default function Image() {
  return renderInteractiveArticleCard("barra-factor-model");
}
