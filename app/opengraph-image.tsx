import { renderShareCard, shareCardSize, WORKS } from "@/lib/article-social-image";
import { heroContent, liveSites, products } from "@/lib/content";

export const alt = `Jeffrey Emanuel: ${heroContent.title}`;
export const size = shareCardSize;
export const contentType = "image/jpeg";

export default function Image() {
  return renderShareCard({
    kicker: `${products.length + liveSites.length} live sites`,
    title: heroContent.title,
    picture: WORKS,
  });
}
