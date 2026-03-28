"use client";

import { useState } from "react";

interface EmailCaptureProps {
  videoId?: string;
  videoTitle?: string;
}

export default function EmailCapture({ videoId, videoTitle }: EmailCaptureProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error" | "exists">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [dismissed, setDismissed] = useState(false);

  // Check if already subscribed (localStorage)
  const isAlreadySubscribed =
    typeof window !== "undefined" &&
    localStorage.getItem("cleartake_subscribed") === "true";

  if (dismissed || isAlreadySubscribed) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, videoId, videoTitle, source: "cleartake_result" }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      if (data.message === "already_subscribed") {
        setStatus("exists");
        localStorage.setItem("cleartake_subscribed", "true");
      } else {
        setStatus("success");
        localStorage.setItem("cleartake_subscribed", "true");
      }
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Failed to subscribe");
    }
  };

  if (status === "success") {
    return (
      <div className="mt-6 animate-fade-in-up" style={{ animationFillMode: "forwards" }}>
        <div className="border border-green-600/40 bg-green-950/20 rounded-xl p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-green-900/50 flex items-center justify-center shrink-0 text-xl">
            ✅
          </div>
          <div>
            <p className="text-green-300 font-semibold text-sm">You&apos;re in!</p>
            <p className="text-neutral-400 text-xs mt-0.5">
              Weekly AI insights landing in your inbox. No spam, ever.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (status === "exists") {
    return (
      <div className="mt-6">
        <div className="border border-neutral-700/40 bg-neutral-900/30 rounded-xl p-5 flex items-center gap-4">
          <span className="text-xl">👋</span>
          <p className="text-neutral-400 text-sm">Already subscribed — you&apos;re on the list!</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="mt-6 animate-fade-in-up"
      style={{ animationDelay: "1s", opacity: 0, animationFillMode: "forwards" }}
    >
      <div className="relative border border-indigo-600/30 bg-indigo-950/10 rounded-xl p-6 overflow-hidden">
        {/* Background glow */}
        <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-indigo-500/8 rounded-full blur-3xl pointer-events-none" />

        {/* Dismiss */}
        <button
          onClick={() => setDismissed(true)}
          className="absolute top-3 right-3 text-neutral-600 hover:text-neutral-400 transition-colors text-xs p-1"
          aria-label="Dismiss"
        >
          ✕
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🧠</span>
              <span className="text-indigo-400 text-xs font-semibold tracking-widest uppercase">
                Free Weekly Digest
              </span>
            </div>
            <h3 className="text-white font-bold text-base mb-1.5 leading-snug">
              Get smarter about AI every week.
              <br />
              <span className="text-indigo-300 font-normal text-sm">
                No hype — just what&apos;s actually working.
              </span>
            </h3>
            <p className="text-neutral-500 text-xs leading-relaxed">
              Curated AI tools, real-world automation wins, and honest takes — delivered to your inbox by Alex @ NexomateAI.
            </p>

            <div className="flex flex-wrap gap-2 mt-3">
              {["🤖 AI tool reviews", "⚡ Automation playbooks", "📊 What actually works"].map((tag) => (
                <span
                  key={tag}
                  className="text-xs text-indigo-300/60 bg-indigo-900/30 border border-indigo-700/20 px-2.5 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-2 shrink-0 w-full sm:w-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              className="
                bg-neutral-900 border border-neutral-700 hover:border-indigo-500
                focus:border-indigo-400 focus:outline-none
                text-white text-sm placeholder-neutral-600
                px-4 py-2.5 rounded-lg transition-colors w-full sm:w-64
              "
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="
                bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800
                text-white font-semibold text-sm
                px-5 py-2.5 rounded-lg transition-all
                hover:scale-105 disabled:scale-100
                shadow-lg shadow-indigo-900/30
              "
            >
              {status === "loading" ? "Subscribing…" : "Get Free Weekly AI Digest →"}
            </button>
            {status === "error" && (
              <p className="text-red-400 text-xs text-center">{errorMsg}</p>
            )}
            <p className="text-neutral-700 text-xs text-center">
              No spam. Unsubscribe anytime.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
