'use client';

import { QuestionOption } from '@/types';
import { getCategoryDisplayName } from '@/lib/engine/progressCalculator';

interface QuestionCardProps {
  code: string;
  category: string;
  text: string;
  type: 'SINGLE_CHOICE' | 'MULTI_CHOICE';
  options: QuestionOption[];
  isRequired: boolean;
  selectedOptions: string[];
  onSelect: (value: string) => void;
  onDeselect: (value: string) => void;
}

export function QuestionCard({
  code,
  category,
  text,
  type,
  options,
  isRequired,
  selectedOptions,
  onSelect,
  onDeselect,
}: QuestionCardProps) {
  const handleOptionClick = (value: string) => {
    if (type === 'SINGLE_CHOICE') {
      // For single choice, always select (replace previous)
      onSelect(value);
    } else {
      // For multi choice, toggle
      if (selectedOptions.includes(value)) {
        onDeselect(value);
      } else {
        onSelect(value);
      }
    }
  };

  const isSelected = (value: string) => selectedOptions.includes(value);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8 max-w-2xl mx-auto">
      {/* Category badge */}
      <div className="mb-4">
        <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
          {getCategoryDisplayName(category)}
        </span>
        {isRequired && (
          <span className="ml-2 text-red-500 text-sm">* 必填</span>
        )}
      </div>

      {/* Question text */}
      <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-6">
        {text}
      </h2>

      {/* Selection hint */}
      <p className="text-sm text-gray-500 mb-4">
        {type === 'SINGLE_CHOICE' ? '请选择一项' : '可多选'}
      </p>

      {/* Options */}
      <div className="space-y-3">
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => handleOptionClick(option.value)}
            className={`
              w-full p-4 text-left rounded-lg border-2 transition-all duration-200
              ${isSelected(option.value)
                ? 'border-blue-500 bg-blue-50 text-blue-800'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }
            `}
          >
            <div className="flex items-center">
              {/* Selection indicator */}
              <div
                className={`
                  w-5 h-5 mr-3 flex-shrink-0 rounded-${type === 'SINGLE_CHOICE' ? 'full' : 'md'}
                  border-2 flex items-center justify-center
                  ${isSelected(option.value)
                    ? 'border-blue-500 bg-blue-500'
                    : 'border-gray-300'
                  }
                `}
              >
                {isSelected(option.value) && (
                  <svg
                    className="w-3 h-3 text-white"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </div>
              {/* Option label */}
              <span className="font-medium">{option.label}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Question code (for debugging) */}
      <div className="mt-6 text-xs text-gray-400 text-right">
        {code}
      </div>
    </div>
  );
}
