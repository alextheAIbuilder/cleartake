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
