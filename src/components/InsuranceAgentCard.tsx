"use client";

import type { InsuranceContext } from "@/lib/types";

interface InsuranceAgentCardProps {
  context: InsuranceContext;
}

export default function InsuranceAgentCard({ context }: InsuranceAgentCardProps) {
  if (!context.isInsuranceRelated) return null;

  const safeColor = context.agentSafeToShare
    ? {
        bg: "rgba(20,83,45,0.25)",
        border: "rgba(34,197,94,0.35)",
        badgeBg: "rgba(34,197,94,0.15)",
        badgeBorder: "rgba(34,197,94,0.4)",
        badgeText: "text-green-400",
        icon: "✅",
        label: "Safe to Share with Clients",
      }
    : {
        bg: "rgba(120,53,15,0.25)",
        border: "rgba(249,115,22,0.35)",
        badgeBg: "rgba(249,115,22,0.15)",
        badgeBorder: "rgba(249,115,22,0.4)",
        badgeText: "text-orange-400",
        icon: "⚠️",
        label: "Not Recommended for Clients",
      };

  return (
    <div
      className="rounded-xl p-5 border animate-fade-in-up"
      style={{
        background: safeColor.bg,
        borderColor: safeColor.border,
        animationDelay: "0.3s",
        opacity: 0,
        animationFillMode: "forwards",
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs font-bold tracking-widest uppercase text-neutral-400">
          🏢 Insurance Agent Mode
        </span>
        <span
          className="text-xs px-2 py-0.5 rounded-full border font-semibold"
          style={{
            background: safeColor.badgeBg,
            borderColor: safeColor.badgeBorder,
          }}
        >
          <span className={safeColor.badgeText}>
            {safeColor.icon} {safeColor.label}
          </span>
        </span>
      </div>

      {/* Safety reason */}
      <p className="text-neutral-300 text-sm leading-relaxed mb-4">
        {context.agentSafetyReason}
      </p>

      <div className="grid sm:grid-cols-2 gap-3">
        {/* Carrier Bias */}
        <div className="bg-black/20 rounded-lg p-3">
          <p className="text-xs text-neutral-500 uppercase tracking-widest font-semibold mb-1.5">
            Carrier Bias
          </p>
          {context.carrierBias ? (
            <p className="text-amber-300 text-sm flex items-start gap-1.5">
              <span className="text-amber-400 mt-0.5 shrink-0">⚡</span>
              {context.carrierBias}
            </p>
          ) : (
            <p className="text-green-400 text-sm flex items-center gap-1.5">
              <span>✓</span> No carrier bias detected
            </p>
          )}
        </div>

        {/* Regulatory Flags */}
        <div className="bg-black/20 rounded-lg p-3">
          <p className="text-xs text-neutral-500 uppercase tracking-widest font-semibold mb-1.5">
            Compliance Flags
          </p>
          {context.regulatoryFlags && context.regulatoryFlags.length > 0 ? (
            <ul className="space-y-1">
              {context.regulatoryFlags.map((flag, i) => (
                <li key={i} className="text-red-300 text-sm flex items-start gap-1.5">
                  <span className="text-red-400 shrink-0 mt-0.5">⚑</span>
                  {flag}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-green-400 text-sm flex items-center gap-1.5">
              <span>✓</span> No compliance concerns
            </p>
          )}
        </div>
      </div>

      {/* Footer nudge */}
      <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between flex-wrap gap-2">
        <p className="text-neutral-500 text-xs">
          Powered by ClearTake × <span className="text-teal-500">NexomateAI</span>
        </p>
        <a
          href="https://nexomateai.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-teal-400 hover:text-teal-300 transition-colors font-medium"
        >
          Automate your agency content vetting →
        </a>
      </div>
    </div>
  );
}
