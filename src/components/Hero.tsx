export default function Hero() {
  const shareTweetText = encodeURIComponent(
    "This tool is wild — paste any YouTube URL and it tells you the creator's actual motive, what's real, what's exaggerated, and if it's worth your time 👇\n\ncleartake.vercel.app\n\nby @SufiAI4"
  );
  const shareHref = `https://twitter.com/intent/tweet?text=${shareTweetText}`;

  return (
    <div className="text-center pt-20 pb-8 px-4">
      {/* Top action row */}
      <div className="flex items-center justify-center gap-3 mb-5 flex-wrap">
        <a
          href={shareHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-300 border border-neutral-800 hover:border-neutral-600 rounded-full px-3 py-1 transition-colors"
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.74l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          Share this tool
        </a>

        {/* Batch mode pill */}
        <a
          href="/batch"
          className="inline-flex items-center gap-1.5 text-xs text-teal-400 hover:text-teal-300 border border-teal-700/50 hover:border-teal-500/70 bg-teal-950/30 rounded-full px-3 py-1 transition-colors"
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
          </svg>
          Batch Analyzer — analyze 10 videos at once
        </a>
      </div>

      <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-4">
        Clear<span className="text-accent">Take</span>
      </h1>
      <p className="text-lg md:text-xl text-neutral-400 max-w-2xl mx-auto">
        Cut through the noise. Get the real take on any YouTube video.
      </p>
    </div>
  );
}
