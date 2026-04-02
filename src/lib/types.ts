export type Verdict = "worth_watching" | "proceed_with_caution" | "skip_it";

export interface InsuranceContext {
  isInsuranceRelated: boolean;
  carrierBias: string | null;
  regulatoryFlags: string[];
  agentSafeToShare: boolean;
  agentSafetyReason: string;
}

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
  credibilityScore: number;
  insuranceContext?: InsuranceContext;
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

// Batch analysis types
export type BatchItemStatus = "pending" | "fetching" | "analyzing" | "done" | "error";

export interface BatchItem {
  url: string;
  status: BatchItemStatus;
  result?: AnalysisResult;
  error?: string;
}

export interface BatchAnalysisRequest {
  urls: string[];
}

export interface BatchAnalysisResponse {
  results: Array<{
    url: string;
    videoId?: string;
    result?: AnalysisResult;
    error?: string;
  }>;
}
