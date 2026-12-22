import { renderInteractiveArticleCard, shareCardSize } from "@/lib/article-social-image";

export const alt = "Using AI Agents and Skills to Migrate Off Slack | Jeffrey Emanuel";
export const size = shareCardSize;
export const contentType = "image/png";

export default function Image() {
  return renderInteractiveArticleCard("slack-mattermost-migration");
}
