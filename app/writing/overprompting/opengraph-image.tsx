import { renderInteractiveArticleCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "The Overprompting Trap | Jeffrey Emanuel";
export const size = shareCardSize;
export const contentType = "image/jpeg";

export default function Image() {
  return renderInteractiveArticleCard("overprompting");
}
