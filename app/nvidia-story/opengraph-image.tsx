import { art, renderShareCard, shareCardSize } from "@/lib/article-social-image";
import { nvidiaStoryData } from "@/lib/content";

export const alt = "The $600B Drop: how a blog post moved markets, by Jeffrey Emanuel";
export const size = shareCardSize;
export const contentType = "image/jpeg";

export default function Image() {
  return renderShareCard({
    kicker: "The Nvidia essay",
    title: nvidiaStoryData.hero.headline,
    description: "A 12,000-word blog post and the largest one-day loss in stock market history.",
    picture: art("ticker"),
  });
}
