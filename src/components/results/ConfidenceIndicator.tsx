'use client';

interface ConfidenceIndicatorProps {
  score: number;
}

export function ConfidenceIndicator({ score }: ConfidenceIndicatorProps) {
  const percentage = Math.round(score * 100);

  // Determine color based on score
  let colorClass = 'text-red-600';
  let bgClass = 'bg-red-100';
  let barColor = 'bg-red-500';
  let label = '低';

  if (score >= 0.8) {
    colorClass = 'text-green-600';
    bgClass = 'bg-green-100';
    barColor = 'bg-green-500';
    label = '高';
  } else if (score >= 0.5) {
    colorClass = 'text-yellow-600';
    bgClass = 'bg-yellow-100';
    barColor = 'bg-yellow-500';
    label = '中';
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2">
        <span className="text-gray-600 font-medium">可信度</span>
        <span className={`px-2 py-0.5 rounded ${bgClass} ${colorClass} text-sm font-semibold`}>
          {label}
        </span>
      </div>
      <div className="flex-1 flex items-center gap-3">
        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full ${barColor} transition-all duration-500`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span className={`font-bold ${colorClass}`}>{percentage}%</span>
      </div>
    </div>
  );
}
