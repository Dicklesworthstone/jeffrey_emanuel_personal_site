import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Consulting for Hedge Funds & Investors | Jeffrey Emanuel",
  description:
    "A decade on the buy side at Balyasny, Millennium and other funds, now building with AI agents every day. Agent workflows, AI risk analysis, staff training and IC briefings.",
  alternates: {
    canonical: "/consulting",
  },
};

export default function ConsultingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
