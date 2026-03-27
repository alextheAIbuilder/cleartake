export type Verdict = "worth_watching" | "proceed_with_caution" | "skip_it";

export interface AnalysisResult {
  videoId: string;
  title: string;
  author: string;
  thumbnail: string;
  motive: string;
  summary: string;
  whatsReal: string[];
  whatsExaggerated: string[];
  keyTakeaways: string[];
  bottomLine: string;
  verdict: Verdict;
  verdictReason: string;
}

export interface HistoryItem {
  videoId: string;
  title: string;
  author: string;
  thumbnail: string;
  verdict: Verdict;
  timestamp: number;
}

export interface AnalyzeRequest {
  url: string;
}

export type LoadingStep =
  | "idle"
  | "fetching-details"
  | "getting-transcript"
  | "analyzing"
  | "done"
  | "error";
