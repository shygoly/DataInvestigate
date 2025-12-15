'use client';

interface ProgressBarProps {
  answered: number;
  total: number;
  percentage: number;
  estimatedTime?: string;
}

export function ProgressBar({ answered, total, percentage, estimatedTime }: ProgressBarProps) {
  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      {/* Progress info */}
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm text-gray-600">
          进度: {answered} / {total} 题
        </span>
        <span className="text-sm font-medium text-blue-600">
          {percentage}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
        <div
          className="bg-blue-600 h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Estimated time */}
      {estimatedTime && (
        <div className="mt-2 text-xs text-gray-500 text-right">
          预计剩余: {estimatedTime}
        </div>
      )}
    </div>
  );
}

// Category-based segmented progress bar
interface CategoryProgressItem {
  category: string;
  displayName: string;
  total: number;
  answered: number;
  isActive: boolean;
}

interface SegmentedProgressBarProps {
  categoryProgress: CategoryProgressItem[];
}

export function SegmentedProgressBar({ categoryProgress }: SegmentedProgressBarProps) {
  const totalQuestions = categoryProgress.reduce((sum, cat) => sum + cat.total, 0);

  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      {/* Segmented bar */}
      <div className="flex w-full h-2 bg-gray-100 rounded-full overflow-hidden">
        {categoryProgress.map((cat, index) => {
          const width = (cat.total / totalQuestions) * 100;
          const fillPercent = cat.total > 0 ? (cat.answered / cat.total) * 100 : 0;

          return (
            <div
              key={cat.category}
              className={`h-full relative ${index > 0 ? 'border-l border-white' : ''}`}
              style={{ width: `${width}%` }}
            >
              <div
                className={`
                  h-full transition-all duration-500
                  ${cat.isActive ? 'bg-blue-600' : 'bg-blue-400'}
                `}
                style={{ width: `${fillPercent}%` }}
              />
            </div>
          );
        })}
      </div>

      {/* Category labels */}
      <div className="flex mt-2">
        {categoryProgress.map((cat) => {
          const width = (cat.total / totalQuestions) * 100;
          return (
            <div
              key={cat.category}
              className="text-center"
              style={{ width: `${width}%` }}
            >
              <span
                className={`
                  text-xs truncate block
                  ${cat.isActive ? 'text-blue-600 font-medium' : 'text-gray-400'}
                `}
                title={cat.displayName}
              >
                {cat.displayName}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
