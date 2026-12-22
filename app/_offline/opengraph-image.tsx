import { renderShareCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "Offline - Jeffrey Emanuel";
export const size = shareCardSize;
export const contentType = "image/png";

export default function Image() {
  return renderShareCard({
    kicker: "Offline",
    title: "You are offline",
    description: "Check your connection and try again.",
  });
}
