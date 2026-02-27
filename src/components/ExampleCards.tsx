const examples = [
  {
    title: '"10X Your Productivity with AI" — Tech Influencer',
    bottomLine:
      "Solid tips buried under heavy affiliate pushing. The core advice works, but half the video is a sales pitch for sponsored tools.",
    verdict: "Mixed" as const,
  },
  {
    title: '"This Stock Will 100X" — Finance Guru',
    bottomLine:
      "Cherry-picked data with no mention of risks. The creator has undisclosed holdings in the recommended assets.",
    verdict: "Skeptical" as const,
  },
  {
    title: '"Honest Review: M4 MacBook Pro" — Tech Reviewer',
    bottomLine:
      "Genuinely balanced review with real benchmarks. Minor sponsor mention clearly disclosed. Trustworthy take.",
    verdict: "Trustworthy" as const,
  },
];

const verdictColors = {
  Mixed: "text-amber-400 border-amber-400/30",
  Skeptical: "text-red-400 border-red-400/30",
  Trustworthy: "text-green-400 border-green-400/30",
};

export default function ExampleCards() {
  return (
    <div className="max-w-4xl mx-auto px-4 pb-16">
      <p className="text-neutral-500 text-sm text-center mb-6">
        Example analyses
      </p>
      <div className="grid md:grid-cols-3 gap-4">
        {examples.map((ex, i) => (
          <div
            key={i}
            className={`bg-card border border-card-border rounded-lg p-5 animate-fade-in-up-delay-${i + 1}`}
          >
            <h3 className="text-white font-medium text-sm mb-3 leading-snug">
              {ex.title}
            </h3>
            <p className="text-neutral-400 text-sm mb-4 leading-relaxed">
              {ex.bottomLine}
            </p>
            <span
              className={`text-xs font-medium px-2.5 py-1 rounded-full border ${verdictColors[ex.verdict]}`}
            >
              {ex.verdict}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
