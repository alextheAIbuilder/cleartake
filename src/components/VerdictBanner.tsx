"use client";

import type { Verdict } from "@/lib/types";

interface VerdictBannerProps {
  verdict: Verdict;
  verdictReason: string;
}

const VERDICT_CONFIG = {
  worth_watching: {
    label: "✅ Worth Watching",
    bg: "bg-emerald-950/60 border-emerald-500/40",
    badge: "bg-emerald-500 text-emerald-950",
    text: "text-emerald-300",
  },
  proceed_with_caution: {
    label: "⚠️ Proceed with Caution",
    bg: "bg-amber-950/60 border-amber-500/40",
    badge: "bg-amber-500 text-amber-950",
    text: "text-amber-300",
  },
  skip_it: {
    label: "🚫 Skip It",
    bg: "bg-red-950/60 border-red-500/40",
    badge: "bg-red-500 text-white",
    text: "text-red-300",
  },
};

export default function VerdictBanner({ verdict, verdictReason }: VerdictBannerProps) {
  const config = VERDICT_CONFIG[verdict];

  return (
    <div
      className={`border rounded-xl p-5 mb-4 animate-fade-in-up ${config.bg}`}
      style={{ opacity: 0, animationFillMode: "forwards" }}
    >
      <div className="flex items-center gap-3 mb-2">
        <span className={`text-xs font-bold px-3 py-1 rounded-full ${config.badge}`}>
          {config.label}
        </span>
      </div>
      <p className={`text-sm leading-relaxed ${config.text}`}>{verdictReason}</p>
    </div>
  );
}
