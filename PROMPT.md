# ClearTake — YouTube Video Summarizer

Build a Next.js 14 web app called "ClearTake" — an honest YouTube video summarizer.

## What It Does
User pastes a YouTube URL → app fetches transcript → AI analyzes it → returns structured honest summary.

## Tech Stack
- Next.js 14 (App Router), TypeScript, Tailwind CSS, No database (stateless MVP)

## Pages

### Home Page (/)
- Dark theme (#0a0a0a bg), clean minimal design
- Large centered input: "Paste a YouTube URL" with "Analyze" button
- Below: 3 example summaries as cards (hardcoded)
- Footer: "Built by NexomateAI"
- Hero: "Cut through the noise. Get the real take on any YouTube video."

### Result (same page, below input)
- Loading: "Fetching video details..." → "Getting transcript..." → "Analyzing content..."
- Cards: Video Details (thumbnail/title/creator), Creator's Motive, Summary, What's Real (green), What's Exaggerated (amber), Key Takeaways, Bottom Line
- Copy + Share buttons

## API: POST /api/analyze
Input: { url: "youtube-url" }
1. Extract video ID
2. Fetch metadata via noembed.com
3. Fetch transcript via Python script (child_process)
4. Send to OpenAI gpt-4o-mini with analysis prompt
5. Return structured JSON

## Python script (scripts/transcript.py) — already created, just use it

## AI Prompt for analysis:
"You are ClearTake — an honest YouTube video analyzer. Rules: check if creator is selling something, check for cherry-picked demos, check ToS violations. Be fair not cynical. Return JSON: {motive, summary, whatsReal[], whatsExaggerated[], keyTakeaways[], bottomLine}"

## Design
- Cards: #141414 with #222 border, accent cyan #06b6d4, green #22c55e for real, amber #f59e0b for exaggerated
- Inter font, rounded-lg, mobile responsive, fade animations
- Premium feel

## Env: OPENAI_API_KEY (mock mode if not set)

When completely finished, run: openclaw system event --text "Done: ClearTake MVP built" --mode now
