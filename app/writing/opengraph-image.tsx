import { renderShareCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "Writing by Jeffrey Emanuel: essays on AI, markets, and software engineering";
export const size = shareCardSize;
export const contentType = "image/png";

export default function Image() {
  return renderShareCard({
    kicker: "Writing",
    title: "Essays, research notes, and deep dives",
    description: "On AI architecture, market mechanics, and software engineering.",
  });
}
