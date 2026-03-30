import type { Metadata } from "next";
import SharePageClient from "./SharePageClient";

interface SharePageProps {
  searchParams: Promise<{ d?: string }>;
}

export async function generateMetadata({ searchParams }: SharePageProps): Promise<Metadata> {
  const params = await searchParams;
  // Try to decode for OG tags
  if (params.d) {
    try {
      const { decodeShareData } = await import("@/lib/share");
      const result = decodeShareData(params.d);
      if (result) {
        const verdictEmoji =
          result.verdict === "worth_watching"
            ? "✅"
            : result.verdict === "proceed_with_caution"
            ? "⚠️"
            : "🚫";
        return {
          title: `${verdictEmoji} ${result.title.slice(0, 60)} — ClearTake`,
          description: result.verdictReason,
          openGraph: {
            title: `${verdictEmoji} ${result.title}`,
            description: `Credibility: ${result.credibilityScore}/100 — ${result.verdictReason}`,
            images: [result.thumbnail],
          },
          twitter: {
            card: "summary_large_image",
            title: `${verdictEmoji} ${result.title}`,
            description: result.verdictReason,
            images: [result.thumbnail],
          },
        };
      }
    } catch {
      // fall through to default
    }
  }
  return {
    title: "ClearTake — Shared Video Analysis",
    description: "Honest AI-powered YouTube video analysis",
  };
}

export default async function SharePage({ searchParams }: SharePageProps) {
  const params = await searchParams;
  return <SharePageClient token={params.d} />;
}
