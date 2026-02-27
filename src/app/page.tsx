"use client";

import { useState } from "react";
import Hero from "@/components/Hero";
import UrlInput from "@/components/UrlInput";
import ExampleCards from "@/components/ExampleCards";
import ResultSection from "@/components/ResultSection";
import Footer from "@/components/Footer";
import type { AnalysisResult, LoadingStep } from "@/lib/types";

export default function Home() {
  const [loadingStep, setLoadingStep] = useState<LoadingStep>("idle");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (url: string) => {
    setResult(null);
    setError(null);
    setLoadingStep("fetching-details");

    try {
      // Simulate progress steps (the API handles everything but we show stages)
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
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoadingStep("error");
    }
  };

  return (
    <main className="min-h-screen flex flex-col">
      <div className="flex-1">
        <Hero />
        <UrlInput onSubmit={handleAnalyze} loadingStep={loadingStep} />

        {error && (
          <div className="max-w-2xl mx-auto px-4 pb-8">
            <div className="bg-red-950/50 border border-red-800/50 rounded-lg p-4 text-red-300 text-sm text-center">
              {error}
            </div>
          </div>
        )}

        {result ? <ResultSection result={result} /> : <ExampleCards />}
      </div>
      <Footer />
    </main>
  );
}
