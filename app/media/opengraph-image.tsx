import { renderShareCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "Jeffrey Emanuel in the media: press, podcasts, and long-form conversations";
export const size = shareCardSize;
export const contentType = "image/png";

export default function Image() {
  return renderShareCard({
    kicker: "Media",
    title: "Press, podcasts, and long-form conversations",
    description: "The Nvidia essay, agentic coding tools, and how AI is reshaping markets.",
  });
}
