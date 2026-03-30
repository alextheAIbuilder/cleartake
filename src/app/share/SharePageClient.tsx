"use client";

import { useMemo } from "react";
import Link from "next/link";
import { decodeShareData } from "@/lib/share";
import type { AnalysisResult } from "@/lib/types";
import VerdictBanner from "@/components/VerdictBanner";
import CredibilityScore from "@/components/CredibilityScore";
import InsuranceAgentCard from "@/components/InsuranceAgentCard";

function Card({
  title,
  icon,
  children,
  className = "",
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-card border border-card-border rounded-lg p-5 ${className}`}>
      <h3 className="text-white font-semibold text-sm flex items-center gap-2 mb-3">
        <span>{icon}</span> {title}
      </h3>
      {children}
    </div>
  );
}

function ListItems({ items, color }: { items: string[]; color: "green" | "amber" | "blue" }) {
  const dotColor =
    color === "green" ? "bg-real" : color === "amber" ? "bg-exaggerated" : "bg-accent";
  const textColor =
    color === "green"
      ? "text-green-300"
      : color === "amber"
      ? "text-amber-300"
      : "text-neutral-300";
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2.5 text-sm">
          <span className={`${dotColor} w-1.5 h-1.5 rounded-full mt-1.5 shrink-0`} />
          <span className={textColor}>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function SharedAnalysis({ result }: { result: AnalysisResult }) {
  return (
    <div className="max-w-4xl mx-auto px-4 pb-16">
      {/* Shared badge */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs text-neutral-500 bg-neutral-900 border border-neutral-800 px-3 py-1 rounded-full">
          🔗 Shared analysis
        </span>
        <Link
          href={`/?v=${result.videoId}`}
          className="text-xs text-teal-400 hover:text-teal-300 transition-colors"
        >
          Re-analyze ↗
        </Link>
      </div>

      <VerdictBanner verdict={result.verdict} verdictReason={result.verdictReason} />

      {typeof result.credibilityScore === "number" && (
        <div className="mb-4">
          <CredibilityScore score={result.credibilityScore} />
        </div>
      )}

      {/* Video Details */}
      <Card title="Video Details" icon="🎬">
        <div className="flex gap-4">
          <img
            src={result.thumbnail}
            alt={result.title}
            className="w-32 h-20 object-cover rounded-md shrink-0"
          />
          <div>
            <p className="text-white text-sm font-medium leading-snug">{result.title}</p>
            <p className="text-neutral-500 text-xs mt-1">{result.author}</p>
            <a
              href={`https://youtube.com/watch?v=${result.videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-teal-500 hover:text-teal-400 mt-2 inline-block transition-colors"
            >
              Watch on YouTube ↗
            </a>
          </div>
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-4 mt-4">
        <Card title="Creator's Motive" icon="🎯">
          <p className="text-neutral-300 text-sm leading-relaxed">{result.motive}</p>
        </Card>
        <Card title="Summary" icon="📝">
          <p className="text-neutral-300 text-sm leading-relaxed">{result.summary}</p>
        </Card>
        <Card title="What's Real" icon="✅">
          <ListItems items={result.whatsReal} color="green" />
        </Card>
        <Card title="What's Exaggerated" icon="⚠️">
          <ListItems items={result.whatsExaggerated} color="amber" />
        </Card>
      </div>

      <div className="mt-4">
        <Card title="Key Takeaways" icon="💡">
          <ListItems items={result.keyTakeaways} color="blue" />
        </Card>
      </div>

      {result.insuranceContext?.isInsuranceRelated && (
        <div className="mt-4">
          <InsuranceAgentCard context={result.insuranceContext} />
        </div>
      )}

      <div className="mt-4">
        <Card title="Bottom Line" icon="🏁">
          <p className="text-white text-sm leading-relaxed font-medium">{result.bottomLine}</p>
        </Card>
      </div>

      {/* CTA — Analyze Your Own */}
      <div className="mt-8 text-center">
        <p className="text-neutral-500 text-sm mb-3">
          Want to analyze a video yourself?
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-teal-950 font-bold text-sm px-6 py-3 rounded-lg transition-all hover:scale-105 shadow-lg shadow-teal-900/40"
        >
          Try ClearTake Free →
        </Link>
      </div>

      {/* NexomateAI lead card */}
      <div className="mt-6 relative border border-teal-600/40 bg-teal-950/20 rounded-xl p-6 overflow-hidden">
        <div className="absolute -top-8 -right-8 w-32 h-32 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-teal-400 text-xs font-semibold tracking-widest uppercase">NexomateAI</span>
              <span className="text-teal-700 text-xs">•</span>
              <span className="text-teal-600 text-xs">AI Automation for Insurance</span>
            </div>
            <h3 className="text-white font-bold text-base mb-1.5 leading-snug">
              Running an insurance agency?<br />
              <span className="text-teal-400">AI can save you 15+ hrs/week.</span>
            </h3>
            <p className="text-neutral-400 text-sm leading-relaxed max-w-md">
              We automate quotes, follow-ups, renewals, and compliance docs — so your team closes more, faster.
            </p>
          </div>
          <div className="flex flex-col gap-2 shrink-0">
            <a
              href="https://nexomateai.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 bg-teal-500 hover:bg-teal-400 text-teal-950 font-bold text-sm px-5 py-2.5 rounded-lg transition-all hover:scale-105 shadow-lg shadow-teal-900/40 whitespace-nowrap"
            >
              Get Free AI Audit →
            </a>
            <p className="text-neutral-600 text-xs text-center">30 min · no pitch · just value</p>
          </div>
        </div>
      </div>

      {/* Powered by */}
      <p className="text-center text-neutral-700 text-xs mt-6">
        Analyzed by{" "}
        <Link href="/" className="text-neutral-500 hover:text-neutral-300 transition-colors">
          ClearTake
        </Link>{" "}
        — honest AI video analysis
      </p>
    </div>
  );
}

export default function SharePageClient({ token }: { token?: string }) {
  const result = useMemo(() => {
    if (!token) return null;
    return decodeShareData(token);
  }, [token]);

  return (
    <main className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-neutral-800/50 py-4 px-4 mb-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <span className="text-lg font-bold text-white group-hover:text-teal-400 transition-colors">
              ClearTake
            </span>
            <span className="text-neutral-600 text-xs">/ shared analysis</span>
          </Link>
          <Link
            href="/"
            className="text-xs bg-teal-500/10 border border-teal-500/30 text-teal-400 hover:bg-teal-500/20 px-3 py-1.5 rounded-lg transition-colors"
          >
            Analyze a Video →
          </Link>
        </div>
      </header>

      <div className="flex-1">
        {!token ? (
          <div className="max-w-2xl mx-auto px-4 text-center py-16">
            <p className="text-neutral-400 text-lg mb-2">No analysis found</p>
            <p className="text-neutral-600 text-sm mb-6">
              This share link appears to be invalid or expired.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-teal-950 font-bold text-sm px-5 py-2.5 rounded-lg transition-colors"
            >
              Analyze a Video →
            </Link>
          </div>
        ) : !result ? (
          <div className="max-w-2xl mx-auto px-4 text-center py-16">
            <p className="text-neutral-400 text-lg mb-2">Couldn&apos;t decode this analysis</p>
            <p className="text-neutral-600 text-sm mb-6">
              The share link may be corrupted or from an older version.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-teal-950 font-bold text-sm px-5 py-2.5 rounded-lg transition-colors"
            >
              Analyze a Video →
            </Link>
          </div>
        ) : (
          <SharedAnalysis result={result} />
        )}
      </div>
    </main>
  );
}
