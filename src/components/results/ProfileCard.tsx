'use client';

import { ProfileSection } from './ProfileSection';

interface ProfileCardProps {
  companyType: string;
  focusStages: string[];
  dataTypes: string[];
  granularity: string | null;
  complianceLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  budgetLevel: 'PILOT' | 'PROJECT' | 'SYSTEM' | 'UNDECIDED';
  confidenceScore: number;
}

export function ProfileCard({
  companyType,
  focusStages,
  dataTypes,
  granularity,
  complianceLevel,
  budgetLevel,
  confidenceScore,
}: ProfileCardProps) {
  const complianceLabels = {
    LOW: '低',
    MEDIUM: '中',
    HIGH: '高',
  };

  const budgetLabels = {
    PILOT: '试点项目 (<10万)',
    PROJECT: '项目级 (10-50万)',
    SYSTEM: '系统级 (50万+)',
    UNDECIDED: '尚未确定',
  };

  const complianceColors = {
    LOW: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    MEDIUM: 'bg-amber-100 text-amber-800 border-amber-200',
    HIGH: 'bg-rose-100 text-rose-800 border-rose-200',
  };

  return (
    <div className="bg-white rounded-2xl shadow-card overflow-hidden border border-pharma-gray-100">
      {/* Header */}
      <div className="relative px-8 py-10 bg-gradient-to-br from-pharma-gray-900 via-pharma-gray-800 to-pharma-blue-900 overflow-hidden">
        {/* Completion badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg mb-4">
          <svg className="w-4 h-4 text-pharma-emerald-400" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span className="text-white/90 text-sm font-medium">分析完成</span>
        </div>

        <h2 className="text-3xl font-bold text-white mb-3 tracking-tight">
          数据需求画像
        </h2>

        {/* Company type with icon */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-pharma-blue-500/20 border border-pharma-blue-400/30 flex items-center justify-center">
            <svg className="w-5 h-5 text-pharma-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <span className="text-white text-lg font-semibold">{companyType}</span>
        </div>
      </div>

      {/* Confidence Score */}
      <div className="px-8 py-6 bg-gradient-to-r from-pharma-blue-50 to-pharma-indigo-50 border-b-2 border-pharma-gray-100">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-sm font-medium text-pharma-gray-600 mb-1">
              画像可信度评分
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-pharma-blue-600">
                {Math.round(confidenceScore * 100)}
              </span>
              <span className="text-lg text-pharma-gray-500 font-medium">
                / 100
              </span>
            </div>
          </div>

          {/* Circular progress indicator */}
          <div className="relative w-24 h-24">
            <svg className="transform -rotate-90 w-24 h-24">
              <circle
                cx="48"
                cy="48"
                r="40"
                stroke="#e0effe"
                strokeWidth="8"
                fill="none"
              />
              <circle
                cx="48"
                cy="48"
                r="40"
                stroke="url(#scoreGradient)"
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 40}`}
                strokeDashoffset={`${2 * Math.PI * 40 * (1 - confidenceScore)}`}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
              <defs>
                <linearGradient id="scoreGradient">
                  <stop offset="0%" stopColor="#0c8ce9" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      </div>

      {/* Profile Sections */}
      <div className="p-6 sm:p-8 space-y-6">
        {/* Focus Stages */}
        <ProfileSection title="关注阶段" iconType="target">
          {focusStages.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {focusStages.map((stage, index) => (
                <span
                  key={index}
                  className="badge-blue"
                >
                  {stage}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-pharma-gray-400">未指定</span>
          )}
        </ProfileSection>

        {/* Data Types */}
        <ProfileSection title="数据类型需求" iconType="database">
          {dataTypes.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {dataTypes.map((type, index) => (
                <span
                  key={index}
                  className="badge-indigo"
                >
                  {type}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-pharma-gray-400">未指定</span>
          )}
        </ProfileSection>

        {/* Granularity */}
        <ProfileSection title="数据颗粒度" iconType="zoom">
          {granularity ? (
            <span className="badge-gray">
              {granularity}
            </span>
          ) : (
            <span className="text-pharma-gray-400">未指定</span>
          )}
        </ProfileSection>

        {/* Compliance Level */}
        <ProfileSection title="合规要求" iconType="shield">
          <span className={`badge ${complianceColors[complianceLevel]}`}>
            {complianceLabels[complianceLevel]}
          </span>
        </ProfileSection>

        {/* Budget Level */}
        <ProfileSection title="预算级别" iconType="currency">
          <span className="px-4 py-2 bg-amber-100 text-amber-800 border border-amber-200 rounded-xl text-sm font-semibold shadow-soft">
            {budgetLabels[budgetLevel]}
          </span>
        </ProfileSection>
      </div>
    </div>
  );
}
