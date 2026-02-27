"use client";

import { useState } from "react";
import type { AnalysisResult } from "@/lib/types";

interface ResultSectionProps {
  result: AnalysisResult;
}

function Card({
  title,
  icon,
  children,
  className = "",
  delay = 0,
}: {
  title: string;
  icon: string;
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div
      className={`bg-card border border-card-border rounded-lg p-5 animate-fade-in-up ${className}`}
      style={{ animationDelay: `${delay * 0.1}s`, opacity: 0, animationFillMode: "forwards" }}
    >
      <h3 className="text-white font-semibold text-sm mb-3 flex items-center gap-2">
        <span>{icon}</span> {title}
      </h3>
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

  const handleCopy = () => {
    const text = `ClearTake Analysis: ${result.title}

Motive: ${result.motive}

Summary: ${result.summary}

What's Real:
${result.whatsReal.map((r) => `• ${r}`).join("\n")}

What's Exaggerated:
${result.whatsExaggerated.map((e) => `• ${e}`).join("\n")}

Key Takeaways:
${result.keyTakeaways.map((t) => `• ${t}`).join("\n")}

Bottom Line: ${result.bottomLine}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `ClearTake: ${result.title}`,
        text: `Bottom Line: ${result.bottomLine}`,
      });
    } else {
      handleCopy();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pb-16">
      {/* Action buttons */}
      <div className="flex justify-end gap-2 mb-4">
        <button
          onClick={handleCopy}
          className="text-xs bg-card border border-card-border hover:border-accent text-neutral-400 hover:text-white px-3 py-1.5 rounded-lg transition-colors"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
        <button
          onClick={handleShare}
          className="text-xs bg-card border border-card-border hover:border-accent text-neutral-400 hover:text-white px-3 py-1.5 rounded-lg transition-colors"
        >
          Share
        </button>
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
        <Card title="Creator's Motive" icon="🎯" delay={1}>
          <p className="text-neutral-300 text-sm leading-relaxed">
            {result.motive}
          </p>
        </Card>

        {/* Summary */}
        <Card title="Summary" icon="📝" delay={2}>
          <p className="text-neutral-300 text-sm leading-relaxed">
            {result.summary}
          </p>
        </Card>

        {/* What's Real */}
        <Card title="What's Real" icon="✅" delay={3}>
          <ListItems items={result.whatsReal} color="green" />
        </Card>

        {/* What's Exaggerated */}
        <Card title="What's Exaggerated" icon="⚠️" delay={4}>
          <ListItems items={result.whatsExaggerated} color="amber" />
        </Card>
      </div>

      {/* Key Takeaways */}
      <div className="mt-4">
        <Card title="Key Takeaways" icon="💡" delay={5}>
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

      {/* Bottom Line */}
      <div className="mt-4">
        <Card title="Bottom Line" icon="🏁" delay={6}>
          <p className="text-white text-sm leading-relaxed font-medium">
            {result.bottomLine}
          </p>
        </Card>
      </div>
    </div>
  );
}
