import React from "react";
import { JsonLd } from "@/components/json-ld";
import { siteConfig } from "@/lib/content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About | Jeffrey Emanuel",
  description:
    "Ten years as a hedge fund analyst, an essay that contributed to Nvidia's $600B one-day drop, and 220+ open-source projects built with AI agents. The full career timeline.",
  alternates: {
    canonical: "/about",
  },
};

const PERSON_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteConfig.name,
  jobTitle: "Founder & CEO",
  worksFor: {
    "@type": "Organization",
    name: "Lumera Network",
  },
  url: "https://jeffreyemanuel.com/about",
  sameAs: [
    siteConfig.social.x,
    siteConfig.social.github,
    siteConfig.social.linkedin,
  ],
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Reed College",
  },
  knowsAbout: ["AI Agents", "Markets", "Software Engineering", "Mathematics", "Finance"],
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={PERSON_SCHEMA} />
      {children}
    </>
  );
}
