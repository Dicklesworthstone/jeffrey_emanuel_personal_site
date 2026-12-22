import { notFound } from "next/navigation";
import { renderShareCard, shareCardSize } from "@/lib/article-social-image";
import { getProjectSlugs } from "@/lib/content";
import { projectCard } from "@/lib/project-social-image";

export const alt = "Project by Jeffrey Emanuel";
export const size = shareCardSize;
export const contentType = "image/jpeg";

export const generateStaticParams = () => getProjectSlugs().map((slug) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const card = projectCard((await params).slug);
  if (!card) notFound();
  return renderShareCard(card);
}
