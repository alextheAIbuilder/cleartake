"use client";

import { useState, useEffect } from "react";
import Hero from "@/components/Hero";
import UrlInput from "@/components/UrlInput";
import ExampleCards from "@/components/ExampleCards";
import ResultSection from "@/components/ResultSection";
import HistorySidebar, { saveToHistory } from "@/components/HistorySidebar";
import Footer from "@/components/Footer";
import type { AnalysisResult, LoadingStep } from "@/lib/types";

export default function Home() {
  const [loadingStep, setLoadingStep] = useState<LoadingStep>("idle");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // On mount: check URL params for ?v=VIDEO_ID and auto-analyze
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const videoId = params.get("v");
    if (videoId) {
      handleAnalyze(`https://www.youtube.com/watch?v=${videoId}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAnalyze = async (url: string) => {
    setResult(null);
    setError(null);
    setLoadingStep("fetching-details");
    document.title = "ClearTake — Analyzing...";

    // Extract video ID for URL param update
    const videoIdMatch = url.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    if (videoIdMatch) {
      const newUrl = `${window.location.pathname}?v=${videoIdMatch[1]}`;
      history.replaceState(null, "", newUrl);
    }

    try {
      const stepTimer1 = setTimeout(
        () => setLoadingStep("getting-transcript"),
        1500
      );
      const stepTimer2 = setTimeout(
        () => setLoadingStep("analyzing"),
        3500
      );

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Analysis failed");
      }

      const data: AnalysisResult = await res.json();
      setResult(data);
      setLoadingStep("done");

      // Update page title dynamically
      const verdictEmoji =
        data.verdict === "worth_watching"
          ? "✅"
          : data.verdict === "proceed_with_caution"
          ? "⚠️"
          : "🚫";
      document.title = `${verdictEmoji} ${data.title.slice(0, 60)} — ClearTake`;

      // Save to history
      saveToHistory({
        videoId: data.videoId,
        title: data.title,
        author: data.author,
        thumbnail: data.thumbnail,
        verdict: data.verdict,
        timestamp: Date.now(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoadingStep("error");
    }
  };

  const handleHistorySelect = (videoId: string) => {
    handleAnalyze(`https://www.youtube.com/watch?v=${videoId}`);
  };

  return (
    <>
      <HistorySidebar onSelect={handleHistorySelect} />
      <main className="min-h-screen flex flex-col">
        <div className="flex-1">
          <Hero />
          <UrlInput onSubmit={handleAnalyze} loadingStep={loadingStep} />
          {error && (
            <div className="max-w-2xl mx-auto px-4 mb-6">
              <p className="text-red-400 text-sm text-center bg-red-950/30 border border-red-800/40 rounded-lg py-3 px-4">
                {error}
              </p>
            </div>
          )}
          {result ? (
            <ResultSection result={result} />
          ) : loadingStep === "idle" ? (
            <ExampleCards />
          ) : null}
        </div>
        <Footer />
      </main>
    </>
  );
}
