import { NextRequest, NextResponse } from "next/server";
import { execFile } from "child_process";
import { promisify } from "util";
import path from "path";
import type { Verdict } from "@/lib/types";

const execFileAsync = promisify(execFile);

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

async function fetchTranscript(videoId: string): Promise<string> {
  const scriptPath = path.join(process.cwd(), "scripts", "transcript.py");
  try {
    const { stdout } = await execFileAsync("python3", [scriptPath, videoId], {
      timeout: 30000,
    });
    const data = JSON.parse(stdout);
    if (data.error) throw new Error(data.error);
    return data.transcript;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch transcript";
    throw new Error(`Transcript error: ${message}`);
  }
}

const SYSTEM_PROMPT = `You are ClearTake — an honest YouTube video analyzer.

Rules:
- Check if the creator is selling something or has a hidden agenda
- Check for cherry-picked demos, stats, or testimonials
- Check for potential ToS violations or misleading claims
- Be fair, not cynical — give credit where it's due
- Be concise and direct

Return ONLY valid JSON with this exact structure:
{
  "verdict": "worth_watching" | "proceed_with_caution" | "skip_it",
  "verdictReason": "One sentence explaining the verdict",
  "motive": "What the creator's likely motive is (1-2 sentences)",
  "summary": "Concise summary of the video content (2-3 sentences)",
  "whatsReal": ["Point 1", "Point 2", "Point 3"],
  "whatsExaggerated": ["Point 1", "Point 2"],
  "keyTakeaways": ["Takeaway 1", "Takeaway 2", "Takeaway 3"],
  "bottomLine": "Final honest verdict (1-2 sentences)"
}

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
  motive: string;
  summary: string;
  whatsReal: string[];
  whatsExaggerated: string[];
  keyTakeaways: string[];
  bottomLine: string;
}> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    // Mock mode
    return {
      verdict: "proceed_with_caution",
      verdictReason:
        "Mock mode — set ANTHROPIC_API_KEY in .env.local for real analysis.",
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
    };
  }

  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const client = new Anthropic({ apiKey });

  const truncatedTranscript = transcript.slice(0, 14000);

  const message = await client.messages.create({
    model: "claude-3-5-haiku-20241022",
    max_tokens: 1024,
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

  // Extract JSON from the response (handle markdown code blocks)
  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Invalid AI response format");

  return JSON.parse(jsonMatch[0]);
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

    // Analyze with AI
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
