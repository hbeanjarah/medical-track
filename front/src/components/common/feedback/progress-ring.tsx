interface Props {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

function getColor(pct: number) {
  if (pct >= 75) return { stroke: "#10b981", bg: "#ecfdf5" }; // emerald
  if (pct >= 40) return { stroke: "#f59e0b", bg: "#fffbeb" }; // amber
  return { stroke: "#f43f5e", bg: "#fff1f2" }; // rose
}

export function ProgressRing({
  percentage,
  size = 120,
  strokeWidth = 10,
  className = "",
}: Props) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;
  const { stroke, bg } = getColor(percentage);

  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill={bg}
          stroke="#e2e8f0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-slate-900">
          {Math.round(percentage)}%
        </span>
        <span className="text-xs text-slate-500">observance</span>
      </div>
    </div>
  );
}
