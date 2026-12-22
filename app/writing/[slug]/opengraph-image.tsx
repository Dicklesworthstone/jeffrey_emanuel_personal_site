import { notFound } from "next/navigation";
import {
  markdownArticleCard,
  markdownArticleCardSlugs,
  renderShareCard,
  shareCardSize,
} from "@/lib/article-social-image";

export const alt = "Writing article by Jeffrey Emanuel";
export const size = shareCardSize;
export const contentType = "image/jpeg";

export const generateStaticParams = () => markdownArticleCardSlugs.map((slug) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const card = markdownArticleCard((await params).slug);
  if (!card) notFound();
  return renderShareCard(card);
}
