import { NextRequest, NextResponse } from "next/server";
import type { Verdict, InsuranceContext } from "@/lib/types";

function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

interface NoembedResponse {
  title?: string;
  author_name?: string;
  thumbnail_url?: string;
  error?: string;
}

async function fetchMetadata(videoId: string) {
  const url = `https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`;
  const res = await fetch(url);
  const data: NoembedResponse = await res.json();
  if (data.error) throw new Error("Could not fetch video metadata");
  return {
    title: data.title || "Unknown Title",
    author: data.author_name || "Unknown Creator",
    thumbnail:
      data.thumbnail_url ||
      `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
  };
}

async function fetchTranscriptSupadata(videoId: string): Promise<string> {
  const apiKey = process.env.SUPADATA_API_KEY;
  if (!apiKey) throw new Error("SUPADATA_API_KEY not set");

  const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const endpoint = `https://api.supadata.ai/v1/youtube/transcript?url=${encodeURIComponent(videoUrl)}&text=true&lang=en`;

  const res = await fetch(endpoint, {
    headers: { "x-api-key": apiKey },
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Supadata error ${res.status}: ${body.slice(0, 200)}`);
  }

  const data = await res.json();

  // data.content is either a string (text=true) or array of segments
  if (typeof data.content === "string") {
    return data.content;
  }
  if (Array.isArray(data.content)) {
    return data.content.map((s: { text?: string }) => s.text ?? "").join(" ");
  }

  throw new Error("Unexpected transcript format from Supadata");
}

async function fetchTranscriptFallback(videoId: string): Promise<string> {
  // Fallback: yt-api.nexomateai.com (TranscribeStack)
  const apiKey = process.env.TRANSCRIBESTACK_API_KEY;
  if (!apiKey) throw new Error("No fallback transcript API key set");

  const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const endpoint = `https://yt-api.nexomateai.com/v1/transcript?url=${encodeURIComponent(videoUrl)}&lang=en&format=text`;

  const res = await fetch(endpoint, {
    headers: { "x-api-key": apiKey },
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) throw new Error(`TranscribeStack error ${res.status}`);
  const text = await res.text();
  return text;
}

async function fetchTranscript(videoId: string): Promise<string> {
  try {
    return await fetchTranscriptSupadata(videoId);
  } catch (e1) {
    console.warn("Supadata failed, trying TranscribeStack fallback:", e1);
    try {
      return await fetchTranscriptFallback(videoId);
    } catch (e2) {
      console.error("Both transcript APIs failed:", e2);
      throw new Error("Could not fetch transcript. The video may be private, have no captions, or live stream.");
    }
  }
}

const SYSTEM_PROMPT = `You are ClearTake — an honest YouTube video analyzer.

Rules:
- Check if the creator is selling something or has a hidden agenda
- Check for cherry-picked demos, stats, or testimonials
- Check for potential ToS violations or misleading claims
- Be fair, not cynical — give credit where it's due
- Be concise and direct

Also assign a credibilityScore from 0-100:
- 85-100: Highly credible, transparent, well-sourced
- 65-84: Mostly credible with minor agenda or some unverified claims
- 40-64: Mixed — some value but notable bias, cherry-picking, or sales push
- 20-39: Low credibility — primarily promotional, misleading framing
- 0-19: Not credible — outright misleading, manipulative, or deceptive

Also detect if the video is related to insurance (life, health, auto, home, commercial, annuities, etc.) or financial planning. If it is, fill the insuranceContext object. If not, set isInsuranceRelated to false and leave other fields as defaults.

Return ONLY valid JSON with this exact structure:
{
  "verdict": "worth_watching" | "proceed_with_caution" | "skip_it",
  "verdictReason": "One sentence explaining the verdict",
  "credibilityScore": 75,
  "motive": "What the creator's likely motive is (1-2 sentences)",
  "summary": "Concise summary of the video content (2-3 sentences)",
  "whatsReal": ["Point 1", "Point 2", "Point 3"],
  "whatsExaggerated": ["Point 1", "Point 2"],
  "keyTakeaways": ["Takeaway 1", "Takeaway 2", "Takeaway 3"],
  "bottomLine": "Final honest verdict (1-2 sentences)",
  "insuranceContext": {
    "isInsuranceRelated": false,
    "carrierBias": null,
    "regulatoryFlags": [],
    "agentSafeToShare": false,
    "agentSafetyReason": ""
  }
}

For insuranceContext when isInsuranceRelated is true:
- carrierBias: Name the carrier/product if creator clearly favors one, or null if neutral
- regulatoryFlags: Any compliance concerns (e.g., "Quotes specific policy returns without disclosures", "May violate NAIC suitability guidelines")
- agentSafeToShare: true ONLY if an insurance agent could safely share this with a prospect/client without risking their reputation or compliance. Must be genuinely educational and balanced.
- agentSafetyReason: One sentence explaining why it is or isn't safe to share with clients.

Verdict guide:
- worth_watching: Genuine value, honest, creator transparent about motives
- proceed_with_caution: Some value but has a clear agenda or overstates claims
- skip_it: Mostly hype, clickbait, or misleading`;

async function analyzeWithAI(
  transcript: string,
  title: string,
  author: string
): Promise<{
  verdict: Verdict;
  verdictReason: string;
  credibilityScore: number;
  motive: string;
  summary: string;
  whatsReal: string[];
  whatsExaggerated: string[];
  keyTakeaways: string[];
  bottomLine: string;
  insuranceContext?: InsuranceContext;
}> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return {
      verdict: "proceed_with_caution",
      verdictReason:
        "Mock mode — set ANTHROPIC_API_KEY in .env.local for real analysis.",
      credibilityScore: 50,
      motive:
        "Unable to determine motive — running in mock mode. Set ANTHROPIC_API_KEY to enable real analysis.",
      summary: `This is a mock analysis of "${title}" by ${author}. The video transcript was fetched successfully (${transcript.length} characters). Set your ANTHROPIC_API_KEY environment variable for real AI-powered analysis.`,
      whatsReal: [
        "The transcript was successfully retrieved",
        "Video metadata was fetched correctly",
        "The analysis pipeline is working end-to-end",
      ],
      whatsExaggerated: [
        "This mock analysis cannot evaluate actual content claims",
        "Real analysis requires an Anthropic API key",
      ],
      keyTakeaways: [
        "Set ANTHROPIC_API_KEY in .env.local for real analysis",
        "The app infrastructure is fully functional",
        "Try again with an API key to see real results",
      ],
      bottomLine:
        "Mock mode active. The pipeline works — add your Anthropic API key to unlock real AI analysis.",
      insuranceContext: {
        isInsuranceRelated: false,
        carrierBias: null,
        regulatoryFlags: [],
        agentSafeToShare: false,
        agentSafetyReason: "",
      },
    };
  }

  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const client = new Anthropic({ apiKey });

  const truncatedTranscript = transcript.slice(0, 14000);

  const message = await client.messages.create({
    model: "claude-3-5-haiku-20241022",
    max_tokens: 1500,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Analyze this YouTube video:\n\nTitle: ${title}\nCreator: ${author}\n\nTranscript:\n${truncatedTranscript}`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");

  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Invalid AI response format");

  const parsed = JSON.parse(jsonMatch[0]);

  // Ensure credibilityScore is a valid number in range
  if (typeof parsed.credibilityScore !== "number") {
    parsed.credibilityScore = 50;
  }
  parsed.credibilityScore = Math.max(0, Math.min(100, Math.round(parsed.credibilityScore)));

  // Ensure insuranceContext has defaults if missing
  if (!parsed.insuranceContext) {
    parsed.insuranceContext = {
      isInsuranceRelated: false,
      carrierBias: null,
      regulatoryFlags: [],
      agentSafeToShare: false,
      agentSafetyReason: "",
    };
  }

  return parsed;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    const videoId = extractVideoId(url);
    if (!videoId) {
      return NextResponse.json(
        { error: "Invalid YouTube URL" },
        { status: 400 }
      );
    }

    // Fetch metadata and transcript in parallel
    const [metadata, transcript] = await Promise.all([
      fetchMetadata(videoId),
      fetchTranscript(videoId),
    ]);

    const analysis = await analyzeWithAI(
      transcript,
      metadata.title,
      metadata.author
    );

    return NextResponse.json({
      videoId,
      title: metadata.title,
      author: metadata.author,
      thumbnail: metadata.thumbnail,
      ...analysis,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Internal server error";
    console.error("Analysis error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
