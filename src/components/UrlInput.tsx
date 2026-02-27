"use client";

import { useState } from "react";
import type { LoadingStep } from "@/lib/types";

interface UrlInputProps {
  onSubmit: (url: string) => void;
  loadingStep: LoadingStep;
}

export default function UrlInput({ onSubmit, loadingStep }: UrlInputProps) {
  const [url, setUrl] = useState("");
  const isLoading =
    loadingStep !== "idle" &&
    loadingStep !== "done" &&
    loadingStep !== "error";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim() && !isLoading) {
      onSubmit(url.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto px-4 pb-8">
      <div className="flex gap-3">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste a YouTube URL"
          className="flex-1 bg-card border border-card-border rounded-lg px-5 py-3.5 text-white placeholder-neutral-500 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={!url.trim() || isLoading}
          className="bg-accent hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold px-7 py-3.5 rounded-lg transition-colors whitespace-nowrap"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <svg
                className="animate-spin h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Analyzing
            </span>
          ) : (
            "Analyze"
          )}
        </button>
      </div>

      {isLoading && (
        <div className="mt-4 text-center">
          <p className="text-neutral-400 text-sm flex items-center justify-center gap-2">
            <span
              className={
                loadingStep === "fetching-details"
                  ? "text-accent"
                  : "text-neutral-600"
              }
            >
              Fetching video details
            </span>
            <span className="text-neutral-600">→</span>
            <span
              className={
                loadingStep === "getting-transcript"
                  ? "text-accent"
                  : "text-neutral-600"
              }
            >
              Getting transcript
            </span>
            <span className="text-neutral-600">→</span>
            <span
              className={
                loadingStep === "analyzing"
                  ? "text-accent"
                  : "text-neutral-600"
              }
            >
              Analyzing content
            </span>
          </p>
        </div>
      )}
    </form>
  );
}
