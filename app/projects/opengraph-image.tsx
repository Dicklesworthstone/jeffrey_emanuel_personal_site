import { ENGINES, renderShareCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "Projects by Jeffrey Emanuel: products, industry engines and open-source tools";
export const size = shareCardSize;
export const contentType = "image/jpeg";

export default function Image() {
  return renderShareCard({
    kicker: "Projects",
    title: "Products, industry engines and open-source tools",
    picture: ENGINES,
  });
}
