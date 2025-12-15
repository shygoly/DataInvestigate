'use client';

interface NavigationControlsProps {
  onNext: () => void;
  onSkip?: () => void;
  isLoading: boolean;
  canProceed: boolean;
  isRequired: boolean;
  showSkip?: boolean;
}

export function NavigationControls({
  onNext,
  onSkip,
  isLoading,
  canProceed,
  isRequired,
  showSkip = true,
}: NavigationControlsProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8">
      {/* Skip button */}
      {showSkip && !isRequired && onSkip && (
        <button
          type="button"
          onClick={onSkip}
          disabled={isLoading}
          className={`
            px-6 py-3 text-gray-500 font-medium rounded-lg
            transition-all duration-200
            hover:text-gray-700 hover:bg-gray-100
            disabled:opacity-50 disabled:cursor-not-allowed
            order-2 sm:order-1
          `}
        >
          跳过此题
        </button>
      )}

      {/* Spacer for required questions */}
      {(isRequired || !showSkip) && <div className="hidden sm:block" />}

      {/* Next button */}
      <button
        type="button"
        onClick={onNext}
        disabled={isLoading || !canProceed}
        className={`
          px-8 py-3 font-semibold rounded-lg transition-all duration-200
          order-1 sm:order-2
          ${canProceed && !isLoading
            ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }
        `}
      >
        {isLoading ? (
          <span className="flex items-center">
            <svg
              className="animate-spin -ml-1 mr-2 h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            处理中...
          </span>
        ) : (
          '下一题'
        )}
      </button>
    </div>
  );
}

// Completion screen navigation
interface CompletionControlsProps {
  onViewResults: () => void;
  isLoading: boolean;
}

export function CompletionControls({ onViewResults, isLoading }: CompletionControlsProps) {
  return (
    <div className="text-center mt-8">
      <button
        type="button"
        onClick={onViewResults}
        disabled={isLoading}
        className={`
          px-10 py-4 text-lg font-bold rounded-lg transition-all duration-200
          ${!isLoading
            ? 'bg-green-600 text-white hover:bg-green-700 shadow-lg hover:shadow-xl'
            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }
        `}
      >
        {isLoading ? '生成中...' : '查看我的数据需求画像'}
      </button>
    </div>
  );
}
