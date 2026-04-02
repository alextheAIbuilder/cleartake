"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import type { AnalysisResult } from "@/lib/types";

// ─── Types ────────────────────────────────────────────────────────────────────

type ItemStatus = "pending" | "processing" | "done" | "error";

interface BatchItem {
  url: string;
  status: ItemStatus;
  result?: AnalysisResult;
  error?: string;
  videoId?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const VERDICT_CONFIG = {
  worth_watching: {
    label: "Worth Watching",
    emoji: "✅",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    text: "text-emerald-400",
  },
  proceed_with_caution: {
    label: "Caution",
    emoji: "⚠️",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    text: "text-amber-400",
  },
  skip_it: {
    label: "Skip It",
    emoji: "🚫",
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    text: "text-red-400",
  },
};

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 70
      ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
      : score >= 45
      ? "text-amber-400 bg-amber-500/10 border-amber-500/30"
      : "text-red-400 bg-red-500/10 border-red-500/30";
  return (
    <span
      className={`text-xs font-bold border px-2 py-0.5 rounded-full tabular-nums ${color}`}
    >
      {score}/100
    </span>
  );
}

function StatusDot({ status }: { status: ItemStatus }) {
  if (status === "pending")
    return <span className="w-2 h-2 rounded-full bg-neutral-600 inline-block" />;
  if (status === "processing")
    return (
      <span className="w-2 h-2 rounded-full bg-teal-400 inline-block animate-pulse" />
    );
  if (status === "done")
    return <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />;
  return <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />;
}

function buildCsvRow(item: BatchItem): string {
  if (!item.result) return "";
  const r = item.result;
  const safe =
    r.insuranceContext?.isInsuranceRelated
      ? r.insuranceContext.agentSafeToShare
        ? "Yes"
        : "No"
      : "N/A";
  const escape = (s: string) => `"${s.replace(/"/g, '""')}"`;
  return [
    escape(r.title),
    escape(r.author),
    r.verdict.replace(/_/g, " "),
    r.credibilityScore,
    safe,
    escape(r.verdictReason),
    escape(r.bottomLine),
    `https://www.youtube.com/watch?v=${r.videoId}`,
  ].join(",");
}

const CSV_HEADER =
  "Title,Author,Verdict,Credibility Score,Insurance Safe,Verdict Reason,Bottom Line,URL";

// ─── Component ────────────────────────────────────────────────────────────────

export default function BatchAnalyzer() {
  const [rawInput, setRawInput] = useState("");
  const [items, setItems] = useState<BatchItem[]>([]);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);
  const abortRef = useRef<(() => void) | null>(null);

  const parsedUrls = rawInput
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .slice(0, 10);

  const canStart = parsedUrls.length >= 1 && !running;

  // ── Run batch ────────────────────────────────────────────────────────────────
  const handleRun = async () => {
    if (!canStart) return;

    const initial: BatchItem[] = parsedUrls.map((url) => ({
      url,
      status: "pending",
    }));
    setItems(initial);
    setRunning(true);
    setDone(false);

    const controller = new AbortController();
    abortRef.current = () => controller.abort();

    try {
      const res = await fetch("/api/batch-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urls: parsedUrls }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) throw new Error("Server error");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";

      while (true) {
        const { done: streamDone, value } = await reader.read();
        if (streamDone) break;
        buf += decoder.decode(value, { stream: true });

        const events = buf.split("\n\n");
        buf = events.pop() ?? "";

        for (const block of events) {
          const lines = block.split("\n");
          let eventName = "";
          let dataStr = "";
          for (const line of lines) {
            if (line.startsWith("event: ")) eventName = line.slice(7).trim();
            if (line.startsWith("data: ")) dataStr = line.slice(6).trim();
          }
          if (!eventName || !dataStr) continue;

          try {
            const data = JSON.parse(dataStr);
            setItems((prev) => {
              const next = [...prev];
              if (eventName === "item_start") {
                next[data.index] = {
                  ...next[data.index],
                  status: "processing",
                  videoId: data.videoId,
                };
              } else if (eventName === "item_done") {
                next[data.index] = {
                  ...next[data.index],
                  status: "done",
                  result: data.result,
                  videoId: data.videoId,
                };
              } else if (eventName === "item_error") {
                next[data.index] = {
                  ...next[data.index],
                  status: "error",
                  error: data.error,
                };
              }
              return next;
            });
            if (eventName === "complete") setDone(true);
          } catch {
            // ignore parse errors
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        console.error("Batch stream error:", err);
      }
    } finally {
      setRunning(false);
      setDone(true);
    }
  };

  const handleStop = () => {
    abortRef.current?.();
    setRunning(false);
  };

  // ── CSV export ───────────────────────────────────────────────────────────────
  const handleExportCsv = () => {
    const rows = items.filter((i) => i.status === "done").map(buildCsvRow);
    const csv = [CSV_HEADER, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `cleartake-batch-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  // ── Copy summary ─────────────────────────────────────────────────────────────
  const handleCopySummary = () => {
    const lines = items
      .filter((i) => i.status === "done" && i.result)
      .map((i) => {
        const r = i.result!;
        const vc = VERDICT_CONFIG[r.verdict];
        const safe =
          r.insuranceContext?.isInsuranceRelated
            ? r.insuranceContext.agentSafeToShare
              ? " | ✅ Safe to Share"
              : " | ⚠️ Not Safe to Share"
            : "";
        return `${vc.emoji} [${r.credibilityScore}/100] ${r.title}\n   ${r.verdictReason}${safe}`;
      });
    const summary = `ClearTake Batch Analysis — ${new Date().toLocaleDateString()}\n\n${lines.join(
      "\n\n"
    )}\n\nAnalyzed by ClearTake — cleartake.vercel.app`;
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ── Progress stats ────────────────────────────────────────────────────────────
  const doneCount = items.filter((i) => i.status === "done").length;
  const errorCount = items.filter((i) => i.status === "error").length;
  const totalCount = items.length;

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="flex items-center justify-between px-4 py-4 border-b border-card-border max-w-5xl mx-auto">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl">🔍</span>
          <span className="font-bold text-white text-lg group-hover:text-teal-400 transition-colors">
            ClearTake
          </span>
        </Link>
        <span className="text-xs text-neutral-500 bg-card border border-card-border px-3 py-1 rounded-full">
          Batch Analyzer
        </span>
      </nav>

      <main className="max-w-5xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">
            Batch Video Analyzer
          </h1>
          <p className="text-neutral-400 text-sm max-w-lg mx-auto">
            Paste up to 10 YouTube URLs and get credibility scores, verdicts, and
            insurance-safe ratings for all of them at once.
          </p>
        </div>

        {/* Input Card */}
        <div className="bg-card border border-card-border rounded-xl p-6 mb-6">
          <label className="block text-sm font-semibold text-white mb-3">
            YouTube URLs{" "}
            <span className="text-neutral-500 font-normal">
              (one per line, max 10)
            </span>
          </label>
          <textarea
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            disabled={running}
            rows={6}
            placeholder={`https://www.youtube.com/watch?v=abc123\nhttps://youtu.be/def456\nhttps://www.youtube.com/watch?v=ghi789`}
            className="w-full bg-background border border-card-border rounded-lg px-4 py-3 text-sm text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-teal-500/60 resize-none font-mono disabled:opacity-50 transition-colors"
          />

          {/* URL count pill */}
          {parsedUrls.length > 0 && (
            <p className="text-xs text-neutral-500 mt-2">
              {parsedUrls.length} URL{parsedUrls.length !== 1 ? "s" : ""} detected
              {parsedUrls.length === 10 && (
                <span className="text-amber-400 ml-1">(limit reached)</span>
              )}
            </p>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={handleRun}
              disabled={!canStart}
              className="bg-teal-500 hover:bg-teal-400 disabled:opacity-40 disabled:cursor-not-allowed text-teal-950 font-bold px-6 py-2.5 rounded-lg text-sm transition-all hover:scale-105 shadow-lg shadow-teal-900/30"
            >
              Analyze All
            </button>

            {running && (
              <button
                onClick={handleStop}
                className="text-sm text-neutral-400 hover:text-red-400 border border-card-border hover:border-red-500/40 px-4 py-2.5 rounded-lg transition-colors"
              >
                Stop
              </button>
            )}

            {done && doneCount > 0 && (
              <>
                <button
                  onClick={handleExportCsv}
                  className="text-xs text-neutral-400 hover:text-white border border-card-border hover:border-accent px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Export CSV
                </button>

                <button
                  onClick={handleCopySummary}
                  className="text-xs text-neutral-400 hover:text-white border border-card-border hover:border-accent px-3 py-2 rounded-lg transition-colors"
                >
                  {copied ? "✓ Copied!" : "Copy Summary"}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Progress bar */}
        {items.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center justify-between text-xs text-neutral-500 mb-2">
              <span>
                {doneCount + errorCount}/{totalCount} processed
                {errorCount > 0 && (
                  <span className="text-red-400 ml-2">
                    ({errorCount} failed)
                  </span>
                )}
              </span>
              {running && (
                <span className="text-teal-400 animate-pulse">Analyzing…</span>
              )}
              {done && (
                <span className="text-emerald-400">Complete ✓</span>
              )}
            </div>
            <div className="h-1.5 bg-card border border-card-border rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-500 transition-all duration-500 rounded-full"
                style={{
                  width:
                    totalCount > 0
                      ? `${((doneCount + errorCount) / totalCount) * 100}%`
                      : "0%",
                }}
              />
            </div>
          </div>
        )}

        {/* Results */}
        {items.length > 0 && (
          <div className="space-y-3">
            {items.map((item, idx) => (
              <ResultRow key={idx} item={item} />
            ))}
          </div>
        )}

        {/* Empty state hint */}
        {items.length === 0 && (
          <div className="text-center py-16 text-neutral-600 text-sm">
            <div className="text-4xl mb-3">📋</div>
            <p>Paste YouTube URLs above and hit <strong className="text-neutral-400">Analyze All</strong></p>
            <p className="mt-1 text-xs text-neutral-700">
              Great for vetting content before sharing with clients or your team
            </p>
          </div>
        )}

        {/* NexomateAI CTA */}
        {done && doneCount >= 3 && (
          <div className="mt-8 border border-teal-600/40 bg-teal-950/20 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex-1">
              <p className="text-white font-semibold text-sm mb-1">
                Reviewing this much content regularly? 🤔
              </p>
              <p className="text-neutral-400 text-xs leading-relaxed">
                NexomateAI automates content vetting, client follow-ups, and
                renewals for insurance agencies — so you focus on closing, not
                researching.
              </p>
            </div>
            <a
              href="https://nexomateai.com"
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 bg-teal-500 hover:bg-teal-400 text-teal-950 font-bold text-sm px-5 py-2.5 rounded-lg transition-all hover:scale-105 whitespace-nowrap"
            >
              Get Free AI Audit →
            </a>
          </div>
        )}
      </main>
    </div>
  );
}

// ─── Result Row ───────────────────────────────────────────────────────────────

function ResultRow({ item }: { item: BatchItem }) {
  const [expanded, setExpanded] = useState(false);
  const r = item.result;

  // Pending
  if (item.status === "pending" || item.status === "processing") {
    return (
      <div className="bg-card border border-card-border rounded-lg px-4 py-3 flex items-center gap-3">
        <StatusDot status={item.status} />
        <span className="text-neutral-500 text-sm truncate flex-1 font-mono text-xs">
          {item.url}
        </span>
        {item.status === "processing" && (
          <span className="text-teal-400 text-xs animate-pulse">
            Analyzing…
          </span>
        )}
      </div>
    );
  }

  // Error
  if (item.status === "error") {
    return (
      <div className="bg-card border border-red-500/20 rounded-lg px-4 py-3 flex items-center gap-3">
        <StatusDot status="error" />
        <div className="flex-1 min-w-0">
          <p className="text-sm text-neutral-300 truncate font-mono text-xs">
            {item.url}
          </p>
          <p className="text-xs text-red-400 mt-0.5">{item.error ?? "Analysis failed"}</p>
        </div>
      </div>
    );
  }

  if (!r) return null;

  const vc = VERDICT_CONFIG[r.verdict];
  const ins = r.insuranceContext;
  const isInsurance = ins?.isInsuranceRelated;

  return (
    <div
      className={`bg-card border ${
        expanded ? "border-teal-500/30" : "border-card-border"
      } rounded-lg overflow-hidden transition-colors`}
    >
      {/* Summary row (always visible) */}
      <button
        className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-white/[0.02] transition-colors"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
      >
        {/* Thumbnail */}
        {r.thumbnail && (
          <img
            src={r.thumbnail}
            alt={r.title}
            className="w-16 h-10 object-cover rounded shrink-0 hidden sm:block"
          />
        )}

        {/* Title + author */}
        <div className="flex-1 min-w-0">
          <p className="text-sm text-white font-medium truncate leading-snug">
            {r.title}
          </p>
          <p className="text-xs text-neutral-500 mt-0.5 truncate">{r.author}</p>
        </div>

        {/* Badges */}
        <div className="flex items-center gap-2 shrink-0">
          <ScoreBadge score={r.credibilityScore} />
          <span
            className={`text-xs font-semibold border px-2 py-0.5 rounded-full ${vc.bg} ${vc.border} ${vc.text} hidden sm:inline-flex items-center gap-1`}
          >
            {vc.emoji} {vc.label}
          </span>
          {isInsurance && (
            <span
              className={`text-xs border px-2 py-0.5 rounded-full hidden md:inline-flex items-center gap-1 ${
                ins!.agentSafeToShare
                  ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
                  : "text-amber-400 bg-amber-500/10 border-amber-500/30"
              }`}
            >
              {ins!.agentSafeToShare ? "✅ Safe" : "⚠️ Review"}
            </span>
          )}
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className={`text-neutral-600 transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </button>

      {/* Expanded details */}
      {expanded && (
        <div className="px-4 pb-4 pt-1 border-t border-card-border">
          <p className="text-xs text-neutral-400 mb-3 leading-relaxed">
            <span className="text-neutral-500">Verdict reason: </span>
            {r.verdictReason}
          </p>

          <div className="grid sm:grid-cols-2 gap-3 mb-3">
            {/* Motive */}
            <div className="bg-background border border-card-border rounded-lg p-3">
              <p className="text-xs text-neutral-500 mb-1">🎯 Creator&apos;s Motive</p>
              <p className="text-xs text-neutral-300 leading-relaxed">{r.motive}</p>
            </div>
            {/* Bottom line */}
            <div className="bg-background border border-card-border rounded-lg p-3">
              <p className="text-xs text-neutral-500 mb-1">🏁 Bottom Line</p>
              <p className="text-xs text-white font-medium leading-relaxed">{r.bottomLine}</p>
            </div>
          </div>

          {/* Insurance flags */}
          {isInsurance && (
            <div className="bg-background border border-card-border rounded-lg p-3 mb-3">
              <p className="text-xs text-neutral-500 mb-2">🏢 Insurance Agent Mode</p>
              <div className="flex flex-wrap gap-2">
                <span
                  className={`text-xs border px-2 py-0.5 rounded-full ${
                    ins!.agentSafeToShare
                      ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
                      : "text-amber-400 bg-amber-500/10 border-amber-500/30"
                  }`}
                >
                  {ins!.agentSafeToShare ? "✅ Safe to Share" : "⚠️ Not Safe to Share"}
                </span>
                {ins!.carrierBias && (
                  <span className="text-xs border border-amber-500/30 text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full">
                    Carrier bias: {ins!.carrierBias}
                  </span>
                )}
                {ins!.regulatoryFlags?.map((f, i) => (
                  <span
                    key={i}
                    className="text-xs border border-red-500/30 text-red-300 bg-red-500/10 px-2 py-0.5 rounded-full"
                  >
                    ⚑ {f}
                  </span>
                ))}
              </div>
              {ins!.agentSafetyReason && (
                <p className="text-xs text-neutral-400 mt-2 leading-relaxed">
                  {ins!.agentSafetyReason}
                </p>
              )}
            </div>
          )}

          {/* Action links */}
          <div className="flex items-center gap-3">
            <a
              href={`/?v=${r.videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-teal-400 hover:text-teal-300 transition-colors flex items-center gap-1"
            >
              View Full Analysis →
            </a>
            <a
              href={`https://www.youtube.com/watch?v=${r.videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-neutral-500 hover:text-neutral-300 transition-colors"
            >
              Watch on YouTube ↗
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
