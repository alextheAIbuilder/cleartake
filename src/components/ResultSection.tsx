"use client";

import { useState } from "react";
import type { AnalysisResult } from "@/lib/types";
import { buildShareUrl, formatEmailDraft } from "@/lib/share";
import VerdictBanner from "./VerdictBanner";
import EmailCapture from "./EmailCapture";
import CredibilityScore from "./CredibilityScore";
import InsuranceAgentCard from "./InsuranceAgentCard";

interface ResultSectionProps {
  result: AnalysisResult;
}

function Card({
  title,
  icon,
  children,
  className = "",
  delay = 0,
  copyText,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
  className?: string;
  delay?: number;
  copyText?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!copyText) return;
    navigator.clipboard.writeText(copyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className={`bg-card border border-card-border rounded-lg p-5 animate-fade-in-up ${className}`}
      style={{ animationDelay: `${delay * 0.1}s`, opacity: 0, animationFillMode: "forwards" }}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white font-semibold text-sm flex items-center gap-2">
          <span>{icon}</span> {title}
        </h3>
        {copyText && (
          <button
            onClick={handleCopy}
            className="text-xs text-neutral-600 hover:text-neutral-300 transition-colors ml-2 shrink-0"
            title="Copy this section"
          >
            {copied ? "✓" : (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            )}
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

function ListItems({
  items,
  color,
}: {
  items: string[];
  color: "green" | "amber";
}) {
  const dotColor = color === "green" ? "bg-real" : "bg-exaggerated";
  const textColor =
    color === "green" ? "text-green-300" : "text-amber-300";

  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2.5 text-sm">
          <span
            className={`${dotColor} w-1.5 h-1.5 rounded-full mt-1.5 shrink-0`}
          />
          <span className={textColor}>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ResultSection({ result }: ResultSectionProps) {
  const [copied, setCopied] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [reportCopied, setReportCopied] = useState(false);

  const insuranceSection =
    result.insuranceContext?.isInsuranceRelated
      ? `\n🏢 Insurance Agent Mode:
Safe to Share: ${result.insuranceContext.agentSafeToShare ? "Yes ✅" : "No ⚠️"}
${result.insuranceContext.agentSafetyReason}
Carrier Bias: ${result.insuranceContext.carrierBias ?? "None detected"}
Compliance Flags: ${result.insuranceContext.regulatoryFlags?.length ? result.insuranceContext.regulatoryFlags.join(", ") : "None"}\n`
      : "";

  const fullText = `ClearTake Analysis: ${result.title}

Verdict: ${result.verdict.replace(/_/g, " ")} — ${result.verdictReason}
Credibility Score: ${result.credibilityScore}/100

Motive: ${result.motive}

Summary: ${result.summary}

What's Real:
${result.whatsReal.map((r) => `• ${r}`).join("\n")}

What's Exaggerated:
${result.whatsExaggerated.map((e) => `• ${e}`).join("\n")}

Key Takeaways:
${result.keyTakeaways.map((t) => `• ${t}`).join("\n")}
${insuranceSection}
Bottom Line: ${result.bottomLine}

Analyzed by ClearTake — cleartake.vercel.app`;

  const handleCopyAll = () => {
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyEmail = () => {
    const draft = formatEmailDraft(result);
    navigator.clipboard.writeText(draft);
    setEmailCopied(true);
    setTimeout(() => setEmailCopied(false), 2000);
  };

  const handleCopyReportLink = () => {
    const url = buildShareUrl(result);
    navigator.clipboard.writeText(url);
    setReportCopied(true);
    setTimeout(() => setReportCopied(false), 2500);
  };

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}?v=${result.videoId}`
      : "";

  // Build X/Twitter share URL
  const verdictEmoji =
    result.verdict === "worth_watching"
      ? "✅"
      : result.verdict === "proceed_with_caution"
      ? "⚠️"
      : "🚫";

  const buildTweetText = () => {
    // Use the shareable report URL for tweets so recipients see the full analysis
    const reportUrl = buildShareUrl(result);
    const titleSnippet =
      result.title.length > 55
        ? result.title.slice(0, 52) + "…"
        : result.title;
    const reasonSnippet =
      result.verdictReason.length > 80
        ? result.verdictReason.slice(0, 77) + "…"
        : result.verdictReason;

    return (
      `${verdictEmoji} "${titleSnippet}"\n\n` +
      `${reasonSnippet}\n\n` +
      `Analyzed by @SufiAI4's ClearTake 👇\n` +
      reportUrl
    );
  };

  const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(buildTweetText())}`;

  const handleShare = () => {
    const reportUrl = buildShareUrl(result);
    if (navigator.share) {
      navigator.share({
        title: `ClearTake: ${result.title}`,
        text: `${verdictEmoji} ${result.verdictReason}`,
        url: reportUrl,
      });
    } else {
      navigator.clipboard.writeText(reportUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pb-16">
      {/* Verdict Banner */}
      <VerdictBanner verdict={result.verdict} verdictReason={result.verdictReason} />

      {/* Credibility Score */}
      {typeof result.credibilityScore === "number" && (
        <div className="mb-4">
          <CredibilityScore score={result.credibilityScore} />
        </div>
      )}

      {/* Action buttons */}
      <div className="flex justify-end gap-2 mb-4 flex-wrap">
        <button
          onClick={handleCopyAll}
          className="text-xs bg-card border border-card-border hover:border-accent text-neutral-400 hover:text-white px-3 py-1.5 rounded-lg transition-colors"
        >
          {copied ? "Copied!" : "Copy All"}
        </button>

        {/* Copy as Email Draft — insurance agent feature */}
        <button
          onClick={handleCopyEmail}
          title="Copy a ready-to-send email draft for your client or team"
          className="text-xs bg-card border border-card-border hover:border-teal-500/50 text-neutral-400 hover:text-teal-300 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
        >
          {emailCopied ? (
            "✓ Email Copied!"
          ) : (
            <>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
              Copy as Email
            </>
          )}
        </button>

        {/* Share full report link (compressed URL) */}
        <button
          onClick={handleCopyReportLink}
          title="Copy a shareable link with the full analysis — no re-analysis needed"
          className="text-xs bg-card border border-card-border hover:border-teal-500/50 text-neutral-400 hover:text-teal-300 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
        >
          {reportCopied ? (
            "✓ Report Link Copied!"
          ) : (
            <>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
              Share Report
            </>
          )}
        </button>

        <button
          onClick={handleShare}
          className="text-xs bg-card border border-card-border hover:border-accent text-neutral-400 hover:text-white px-3 py-1.5 rounded-lg transition-colors"
        >
          Share Link
        </button>
        <a
          href={tweetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs bg-black border border-neutral-700 hover:border-white text-neutral-300 hover:text-white px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.74l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          Post to X
        </a>
      </div>

      {/* Video Details */}
      <Card title="Video Details" icon="🎬" delay={0}>
        <div className="flex gap-4">
          <img
            src={result.thumbnail}
            alt={result.title}
            className="w-32 h-20 object-cover rounded-md shrink-0"
          />
          <div>
            <p className="text-white text-sm font-medium leading-snug">
              {result.title}
            </p>
            <p className="text-neutral-500 text-xs mt-1">{result.author}</p>
          </div>
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-4 mt-4">
        {/* Creator's Motive */}
        <Card
          title="Creator's Motive"
          icon="🎯"
          delay={1}
          copyText={result.motive}
        >
          <p className="text-neutral-300 text-sm leading-relaxed">
            {result.motive}
          </p>
        </Card>

        {/* Summary */}
        <Card
          title="Summary"
          icon="📝"
          delay={2}
          copyText={result.summary}
        >
          <p className="text-neutral-300 text-sm leading-relaxed">
            {result.summary}
          </p>
        </Card>

        {/* What's Real */}
        <Card
          title="What's Real"
          icon="✅"
          delay={3}
          copyText={result.whatsReal.map((r) => `• ${r}`).join("\n")}
        >
          <ListItems items={result.whatsReal} color="green" />
        </Card>

        {/* What's Exaggerated */}
        <Card
          title="What's Exaggerated"
          icon="⚠️"
          delay={4}
          copyText={result.whatsExaggerated.map((e) => `• ${e}`).join("\n")}
        >
          <ListItems items={result.whatsExaggerated} color="amber" />
        </Card>
      </div>

      {/* Key Takeaways */}
      <div className="mt-4">
        <Card
          title="Key Takeaways"
          icon="💡"
          delay={5}
          copyText={result.keyTakeaways.map((t) => `• ${t}`).join("\n")}
        >
          <ul className="space-y-2">
            {result.keyTakeaways.map((t, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 text-sm text-neutral-300"
              >
                <span className="bg-accent w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" />
                {t}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Insurance Agent Mode */}
      {result.insuranceContext?.isInsuranceRelated && (
        <div className="mt-4">
          <InsuranceAgentCard context={result.insuranceContext} />
        </div>
      )}

      {/* Bottom Line */}
      <div className="mt-4">
        <Card
          title="Bottom Line"
          icon="🏁"
          delay={6}
          copyText={result.bottomLine}
        >
          <p className="text-white text-sm leading-relaxed font-medium">
            {result.bottomLine}
          </p>
        </Card>
      </div>

      {/* Email Lead Capture */}
      <EmailCapture videoId={result.videoId} videoTitle={result.title} />

      {/* Lead Capture — NexomateAI */}
      <div className="mt-6">
        <div
          className="relative border border-teal-600/40 bg-teal-950/20 rounded-xl p-6 animate-fade-in-up overflow-hidden"
          style={{ animationDelay: "0.8s", opacity: 0, animationFillMode: "forwards" }}
        >
          {/* Background glow */}
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-teal-400 text-xs font-semibold tracking-widest uppercase">NexomateAI</span>
                <span className="text-teal-700 text-xs">•</span>
                <span className="text-teal-600 text-xs">AI Automation</span>
              </div>
              <h3 className="text-white font-bold text-base mb-1.5 leading-snug">
                Running an insurance agency?<br />
                <span className="text-teal-400">AI can save you 15+ hrs/week.</span>
              </h3>
              <p className="text-neutral-400 text-sm leading-relaxed max-w-md">
                We automate quotes, follow-ups, renewals, and compliance docs — so your team closes more, faster. No fluff, just working systems.
              </p>

              {/* Social proof pills */}
              <div className="flex flex-wrap gap-2 mt-3">
                {["📋 Quote automation", "🔁 Renewal follow-ups", "📞 Lead nurturing"].map((tag) => (
                  <span
                    key={tag}
                    className="text-xs text-teal-300/70 bg-teal-900/40 border border-teal-700/30 px-2.5 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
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
              <p className="text-neutral-600 text-xs text-center">
                30 min · no pitch · just value
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
