import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClearTake — Honest YouTube Video Summarizer",
  description:
    "Cut through the noise. Get the real take on any YouTube video.",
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
