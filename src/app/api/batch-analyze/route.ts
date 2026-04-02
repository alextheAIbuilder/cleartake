import { NextRequest } from "next/server";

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

export const maxDuration = 120; // 2 min for batch ops

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { urls } = body as { urls: string[] };

  if (!urls || !Array.isArray(urls) || urls.length === 0) {
    return new Response(JSON.stringify({ error: "URLs array is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const validUrls = urls
    .map((u) => u.trim())
    .filter((u) => u.length > 0)
    .slice(0, 10); // cap at 10 videos

  // SSE stream
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      function send(event: string, data: unknown) {
        const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
        controller.enqueue(encoder.encode(payload));
      }

      send("start", { total: validUrls.length });

      for (let i = 0; i < validUrls.length; i++) {
        const url = validUrls[i];
        const videoId = extractVideoId(url);

        if (!videoId) {
          send("item_error", {
            index: i,
            url,
            error: "Invalid YouTube URL",
          });
          continue;
        }

        send("item_start", { index: i, url, videoId });

        try {
          // Call our own analyze API internally
          const origin =
            process.env.NEXT_PUBLIC_BASE_URL ||
            request.headers.get("origin") ||
            "http://localhost:3000";

          const res = await fetch(`${origin}/api/analyze`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url }),
            signal: AbortSignal.timeout(60000),
          });

          if (!res.ok) {
            const errData = await res.json().catch(() => ({ error: "Analysis failed" }));
            throw new Error(errData.error || `HTTP ${res.status}`);
          }

          const result = await res.json();
          send("item_done", { index: i, url, videoId, result });
        } catch (err) {
          const errMsg = err instanceof Error ? err.message : "Unknown error";
          send("item_error", { index: i, url, videoId, error: errMsg });
        }
      }

      send("complete", { total: validUrls.length });
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
