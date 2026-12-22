import { renderInteractiveArticleCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "Lamport's Bakery Algorithm | Jeffrey Emanuel";
export const size = shareCardSize;
export const contentType = "image/jpeg";

export default function Image() {
  return renderInteractiveArticleCard("bakery_algorithm");
}
