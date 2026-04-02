import type { Metadata } from "next";
import BatchAnalyzer from "@/components/BatchAnalyzer";

export const metadata: Metadata = {
  title: "ClearTake — Batch Analyzer",
  description:
    "Analyze up to 10 YouTube videos at once. See credibility scores, verdicts, and insurance-safe ratings at a glance.",
  openGraph: {
    title: "ClearTake Batch Analyzer",
    description: "Vet multiple YouTube videos in one shot. Built for insurance agents.",
  },
};

export default function BatchPage() {
  return <BatchAnalyzer />;
}
