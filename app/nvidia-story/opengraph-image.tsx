import { renderShareCard, shareCardSize } from "@/lib/article-social-image";
import { nvidiaStoryData } from "@/lib/content";

export const alt = "The $600B Drop: how a blog post moved markets, by Jeffrey Emanuel";
export const size = shareCardSize;
export const contentType = "image/png";

export default function Image() {
  return renderShareCard({
    kicker: "The Nvidia essay",
    title: nvidiaStoryData.hero.headline,
    description: nvidiaStoryData.hero.subheadline,
  });
}
