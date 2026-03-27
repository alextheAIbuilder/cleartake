import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClearTake — Honest YouTube Video Analyzer",
  description:
    "Cut through the hype. ClearTake analyzes any YouTube video — spots the motive, what's real, what's exaggerated, and gives you a straight verdict.",
  openGraph: {
    title: "ClearTake — Honest YouTube Video Analyzer",
    description:
      "Cut through the hype. Get the real take on any YouTube video — verdict, motive, what's real, what's exaggerated.",
    siteName: "ClearTake",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "ClearTake — Honest YouTube Video Analyzer",
    description:
      "Cut through the hype. Get the real take on any YouTube video.",
    creator: "@SufiAI4",
    site: "@SufiAI4",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased min-h-screen">{children}</body>
    </html>
  );
}
