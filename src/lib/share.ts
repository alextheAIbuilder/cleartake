import type { AnalysisResult } from "./types";

/**
 * Encode an AnalysisResult into a URL-safe base64 string.
 * We strip the thumbnail URL (fetchable from videoId) to keep it short.
 */
export function encodeShareData(result: AnalysisResult): string {
  // Build a compact version — drop thumbnail (can reconstruct from videoId)
  const compact = { ...result };
  // Keep thumbnail — it's only ~60 chars and avoids a fetch
  const json = JSON.stringify(compact);
  // btoa requires ASCII; use TextEncoder path for safety
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/**
 * Decode a share token back to AnalysisResult.
 * Returns null if the token is invalid/corrupted.
 */
export function decodeShareData(token: string): AnalysisResult | null {
  try {
    const base64 = token.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as AnalysisResult;
  } catch {
    return null;
  }
}

/**
 * Build the full share URL for a given result.
 * Works in both browser and server contexts.
 */
export function buildShareUrl(result: AnalysisResult, origin?: string): string {
  const base = origin ?? (typeof window !== "undefined" ? window.location.origin : "https://cleartake.vercel.app");
  const token = encodeShareData(result);
  return `${base}/share?d=${token}`;
}

/**
 * Format the analysis as a professional email an insurance agent
 * can send to a client or team member.
 */
export function formatEmailDraft(result: AnalysisResult): string {
  const verdictMap: Record<string, string> = {
    worth_watching: "✅ Worth Watching",
    proceed_with_caution: "⚠️ Proceed with Caution",
    skip_it: "🚫 Skip It",
  };
  const verdict = verdictMap[result.verdict] ?? result.verdict;

  const insuranceSection =
    result.insuranceContext?.isInsuranceRelated
      ? `
---
🏢 Insurance Agent Note:
Safe to share with clients: ${result.insuranceContext.agentSafeToShare ? "Yes ✅" : "No ⚠️"}
${result.insuranceContext.agentSafetyReason}${
          result.insuranceContext.carrierBias
            ? `\nCarrier bias detected: ${result.insuranceContext.carrierBias}`
            : ""
        }${
          result.insuranceContext.regulatoryFlags?.length
            ? `\nCompliance flags: ${result.insuranceContext.regulatoryFlags.join(", ")}`
            : ""
        }`
      : "";

  return `Subject: My take on "${result.title}"

Hi,

I ran this video through ClearTake (an AI video analyzer) and wanted to share what it found:

📺 "${result.title}" — ${result.author}
Verdict: ${verdict}
Credibility Score: ${result.credibilityScore}/100

📝 Summary
${result.summary}

✅ What's Real
${result.whatsReal.map((r) => `  • ${r}`).join("\n")}

⚠️ What's Exaggerated
${result.whatsExaggerated.map((e) => `  • ${e}`).join("\n")}

💡 Key Takeaways
${result.keyTakeaways.map((t) => `  • ${t}`).join("\n")}

🏁 Bottom Line
${result.bottomLine}${insuranceSection}

---
Analyzed by ClearTake — https://cleartake.vercel.app
`;
}
