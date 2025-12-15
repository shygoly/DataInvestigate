'use client';

import { ReactNode } from 'react';

interface ProfileSectionProps {
  title: string;
  iconType: 'target' | 'database' | 'zoom' | 'shield' | 'currency';
  children: ReactNode;
}

export function ProfileSection({ title, iconType, children }: ProfileSectionProps) {
  const getIconPath = () => {
    switch (iconType) {
      case 'target':
        return (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        );
      case 'database':
        return (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"
          />
        );
      case 'zoom':
        return (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
          />
        );
      case 'shield':
        return (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
          />
        );
      case 'currency':
        return (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        );
    }
  };

  return (
    <div className="group p-6 bg-pharma-gray-50 rounded-2xl hover:bg-white hover:shadow-card transition-all duration-300 border border-transparent hover:border-pharma-gray-200">
      <div className="flex items-start gap-4">
        {/* Icon container */}
        <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-pharma-blue-100 to-pharma-indigo-100 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
          <svg
            className="w-6 h-6 text-pharma-blue-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {getIconPath()}
          </svg>
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-pharma-gray-600 uppercase tracking-wider mb-3">
            {title}
          </h4>
          <div className="flex flex-wrap gap-2">{children}</div>
        </div>
      </div>
    </div>
  );
}
