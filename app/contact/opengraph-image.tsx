import { PORTRAIT, renderShareCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "Contact Jeffrey Emanuel about consulting, collaborations, or media";
export const size = shareCardSize;
export const contentType = "image/jpeg";

export default function Image() {
  return renderShareCard({
    kicker: "Contact",
    title: "Get in touch",
    description: "For consulting, collaborations, or media, email is best. I read everything.",
    picture: PORTRAIT,
  });
}
