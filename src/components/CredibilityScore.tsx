"use client";

interface CredibilityScoreProps {
  score: number;
}

function getScoreConfig(score: number): {
  label: string;
  color: string;
  trackColor: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
} {
  if (score >= 85)
    return {
      label: "Highly Credible",
      color: "#22c55e",
      trackColor: "rgba(34,197,94,0.15)",
      bgColor: "rgba(20,83,45,0.2)",
      borderColor: "rgba(34,197,94,0.3)",
      textColor: "text-green-400",
    };
  if (score >= 65)
    return {
      label: "Mostly Credible",
      color: "#84cc16",
      trackColor: "rgba(132,204,22,0.15)",
      bgColor: "rgba(54,83,20,0.2)",
      borderColor: "rgba(132,204,22,0.3)",
      textColor: "text-lime-400",
    };
  if (score >= 40)
    return {
      label: "Mixed Credibility",
      color: "#f59e0b",
      trackColor: "rgba(245,158,11,0.15)",
      bgColor: "rgba(120,53,15,0.2)",
      borderColor: "rgba(245,158,11,0.3)",
      textColor: "text-amber-400",
    };
  if (score >= 20)
    return {
      label: "Low Credibility",
      color: "#f97316",
      trackColor: "rgba(249,115,22,0.15)",
      bgColor: "rgba(124,45,18,0.2)",
      borderColor: "rgba(249,115,22,0.3)",
      textColor: "text-orange-400",
    };
  return {
    label: "Not Credible",
    color: "#ef4444",
    trackColor: "rgba(239,68,68,0.15)",
    bgColor: "rgba(127,29,29,0.2)",
    borderColor: "rgba(239,68,68,0.3)",
    textColor: "text-red-400",
  };
}

export default function CredibilityScore({ score }: CredibilityScoreProps) {
  const config = getScoreConfig(score);
  const size = 80;
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  // 270° arc (¾ circle), starting from bottom-left
  const arcLength = circumference * 0.75;
  const filledLength = (score / 100) * arcLength;
  const gapLength = circumference - arcLength;

  return (
    <div
      className="flex items-center gap-4 rounded-xl px-5 py-4 border"
      style={{
        background: config.bgColor,
        borderColor: config.borderColor,
      }}
    >
      {/* Circular gauge */}
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          style={{ transform: "rotate(135deg)" }}
        >
          {/* Track (unfilled arc) */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={config.trackColor}
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${gapLength}`}
            strokeLinecap="round"
          />
          {/* Filled arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={config.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${filledLength} ${circumference - filledLength}`}
            strokeLinecap="round"
            style={{
              filter: `drop-shadow(0 0 4px ${config.color}80)`,
              transition: "stroke-dasharray 0.8s ease",
            }}
          />
        </svg>
        {/* Score number in center */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="text-lg font-bold tabular-nums"
            style={{ color: config.color }}
          >
            {score}
          </span>
        </div>
      </div>

      {/* Label */}
      <div>
        <p className="text-neutral-400 text-xs uppercase tracking-widest font-medium mb-0.5">
          Credibility Score
        </p>
        <p className={`text-base font-bold ${config.textColor}`}>
          {config.label}
        </p>
        <p className="text-neutral-500 text-xs mt-0.5">out of 100</p>
      </div>
    </div>
  );
}
