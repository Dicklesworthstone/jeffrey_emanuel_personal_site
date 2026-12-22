import { art, renderShareCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "Jeffrey Emanuel in the media: press, podcasts, and long-form conversations";
export const size = shareCardSize;
export const contentType = "image/jpeg";

export default function Image() {
  return renderShareCard({
    kicker: "Media",
    title: "Press, podcasts, and long-form conversations",
    description: "The Nvidia essay, AI coding agents, and markets.",
    picture: art("microphone"),
  });
}
