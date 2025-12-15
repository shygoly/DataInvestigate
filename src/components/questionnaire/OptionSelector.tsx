'use client';

import { QuestionOption } from '@/types';

interface OptionSelectorProps {
  type: 'SINGLE_CHOICE' | 'MULTI_CHOICE';
  options: QuestionOption[];
  selectedOptions: string[];
  onChange: (selected: string[]) => void;
  disabled?: boolean;
}

export function OptionSelector({
  type,
  options,
  selectedOptions,
  onChange,
  disabled = false,
}: OptionSelectorProps) {
  const handleSelect = (value: string) => {
    if (disabled) return;

    if (type === 'SINGLE_CHOICE') {
      onChange([value]);
    } else {
      if (selectedOptions.includes(value)) {
        onChange(selectedOptions.filter((v) => v !== value));
      } else {
        onChange([...selectedOptions, value]);
      }
    }
  };

  return (
    <div className="space-y-3">
      {options.map((option) => (
        <OptionButton
          key={option.value}
          type={type}
          option={option}
          isSelected={selectedOptions.includes(option.value)}
          onClick={() => handleSelect(option.value)}
          disabled={disabled}
        />
      ))}
    </div>
  );
}

interface OptionButtonProps {
  type: 'SINGLE_CHOICE' | 'MULTI_CHOICE';
  option: QuestionOption;
  isSelected: boolean;
  onClick: () => void;
  disabled: boolean;
}

function OptionButton({ type, option, isSelected, onClick, disabled }: OptionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full p-4 text-left rounded-lg border-2 transition-all duration-200
        ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
        ${isSelected
          ? 'border-blue-500 bg-blue-50 text-blue-800'
          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
        }
      `}
    >
      <div className="flex items-center">
        {/* Checkbox or Radio indicator */}
        <div
          className={`
            w-5 h-5 mr-3 flex-shrink-0 flex items-center justify-center
            border-2 transition-colors duration-200
            ${type === 'SINGLE_CHOICE' ? 'rounded-full' : 'rounded'}
            ${isSelected
              ? 'border-blue-500 bg-blue-500'
              : 'border-gray-300 bg-white'
            }
          `}
        >
          {isSelected && (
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
        <span className={`font-medium ${isSelected ? 'text-blue-800' : 'text-gray-700'}`}>
          {option.label}
        </span>
      </div>
    </button>
  );
}
