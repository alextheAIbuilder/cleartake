"use client";

import { useState, useEffect } from "react";
import type { HistoryItem, Verdict } from "@/lib/types";

const STORAGE_KEY = "cleartake_history";
const MAX_HISTORY = 10;

const VERDICT_BADGE: Record<Verdict, { label: string; color: string }> = {
  worth_watching: { label: "✅", color: "text-emerald-400" },
  proceed_with_caution: { label: "⚠️", color: "text-amber-400" },
  skip_it: { label: "🚫", color: "text-red-400" },
};

interface HistorySidebarProps {
  onSelect: (videoId: string) => void;
}

export function saveToHistory(item: HistoryItem) {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const history: HistoryItem[] = raw ? JSON.parse(raw) : [];
    // Remove duplicate if exists
    const filtered = history.filter((h) => h.videoId !== item.videoId);
    const updated = [item, ...filtered].slice(0, MAX_HISTORY);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {}
}

export default function HistorySidebar({ onSelect }: HistorySidebarProps) {
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch {}
  }, [open]);

  const clearHistory = () => {
    localStorage.removeItem(STORAGE_KEY);
    setHistory([]);
  };

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed top-4 left-4 z-50 bg-card border border-card-border hover:border-accent text-neutral-400 hover:text-white p-2 rounded-lg transition-colors"
        title="History"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full w-72 bg-[#0e0e0e] border-r border-card-border z-40 transform transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        } overflow-y-auto`}
      >
        <div className="p-4 pt-16">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold text-sm">Recent Analyses</h2>
            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="text-xs text-neutral-500 hover:text-red-400 transition-colors"
              >
                Clear
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="text-neutral-600 text-xs">No analyses yet. Paste a YouTube URL to get started.</p>
          ) : (
            <ul className="space-y-2">
              {history.map((item) => {
                const badge = VERDICT_BADGE[item.verdict];
                return (
                  <li key={item.videoId}>
                    <button
                      onClick={() => {
                        onSelect(item.videoId);
                        setOpen(false);
                      }}
                      className="w-full text-left flex gap-3 p-2 rounded-lg hover:bg-card transition-colors group"
                    >
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="w-16 h-10 object-cover rounded shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-white text-xs font-medium leading-snug line-clamp-2 group-hover:text-accent transition-colors">
                          {item.title}
                        </p>
                        <p className="text-neutral-500 text-xs mt-0.5">
                          <span className={badge.color}>{badge.label}</span>{" "}
                          {item.author}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40"
          onClick={() => setOpen(false)}
        />
      )}
    </>
  );
}
