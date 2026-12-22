import { renderShareCard, shareCardSize, WORKS } from "@/lib/article-social-image";

export const alt = "Offline - Jeffrey Emanuel";
export const size = shareCardSize;
export const contentType = "image/jpeg";

export default function Image() {
  return renderShareCard({
    kicker: "Offline",
    title: "You are offline",
    picture: WORKS,
  });
}
