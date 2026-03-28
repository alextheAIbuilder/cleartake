import { NextRequest, NextResponse } from "next/server";
import { writeFile, readFile, mkdir } from "fs/promises";
import path from "path";

interface Subscriber {
  email: string;
  videoId?: string;
  videoTitle?: string;
  source: string;
  timestamp: string;
  ip?: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const SUBSCRIBERS_FILE = path.join(DATA_DIR, "subscribers.json");

async function readSubscribers(): Promise<Subscriber[]> {
  try {
    const raw = await readFile(SUBSCRIBERS_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function saveSubscribers(subscribers: Subscriber[]): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(SUBSCRIBERS_FILE, JSON.stringify(subscribers, null, 2), "utf-8");
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, videoId, videoTitle, source = "cleartake" } = body;

    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: "Valid email required" }, { status: 400 });
    }

    const subscribers = await readSubscribers();

    // Dedup check
    const alreadyExists = subscribers.some(
      (s) => s.email.toLowerCase() === email.toLowerCase()
    );

    if (alreadyExists) {
      return NextResponse.json({ success: true, message: "already_subscribed" });
    }

    const forwarded = request.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : undefined;

    const newSubscriber: Subscriber = {
      email,
      videoId,
      videoTitle,
      source,
      timestamp: new Date().toISOString(),
      ip,
    };

    subscribers.push(newSubscriber);
    await saveSubscribers(subscribers);

    console.log(`[subscribe] New subscriber: ${email} (total: ${subscribers.length})`);

    // Optional: notify via Telegram if bot token is configured
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_NOTIFY_CHAT_ID;
    if (botToken && chatId) {
      const msg = `🎉 New ClearTake subscriber!\n📧 ${email}${videoTitle ? `\n🎬 Watching: ${videoTitle}` : ""}\n📊 Total: ${subscribers.length}`;
      fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text: msg }),
      }).catch(() => {}); // fire and forget
    }

    return NextResponse.json({ success: true, message: "subscribed" });
  } catch (err) {
    console.error("Subscribe error:", err);
    return NextResponse.json({ error: "Failed to subscribe" }, { status: 500 });
  }
}

// GET: simple stats endpoint
export async function GET() {
  try {
    const subscribers = await readSubscribers();
    return NextResponse.json({
      total: subscribers.length,
      latest: subscribers.slice(-5).map((s) => ({
        email: s.email.replace(/(.{2}).*(@.*)/, "$1***$2"),
        timestamp: s.timestamp,
      })),
    });
  } catch {
    return NextResponse.json({ total: 0, latest: [] });
  }
}
