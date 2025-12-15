'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ProfileCard } from '@/components/results/ProfileCard';
import { ContactForm } from '@/components/results/ContactForm';
import Link from 'next/link';

interface ProfileData {
  id: string;
  sessionId: string;
  companyType: string;
  focusStages: string[];
  dataTypes: string[];
  granularity: string | null;
  complianceLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  budgetLevel: 'PILOT' | 'PROJECT' | 'SYSTEM' | 'UNDECIDED';
  confidenceScore: number;
  createdAt: string;
}

export default function ResultsPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(`/api/sessions/${sessionId}/profile`);

        if (!response.ok) {
          if (response.status === 400) {
            // Session not completed yet, redirect back to questionnaire
            router.push(`/questionnaire?session=${sessionId}`);
            return;
          }
          throw new Error('Failed to fetch profile');
        }

        const data = await response.json();
        setProfile(data);

        // Clear the session from localStorage since completed
        if (typeof window !== 'undefined') {
          localStorage.removeItem('questionnaire_session');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load profile');
      } finally {
        setIsLoading(false);
      }
    };

    if (sessionId) {
      fetchProfile();
    }
  }, [sessionId, router]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-pharma-gray-50 via-pharma-emerald-50/30 to-pharma-blue-50 flex items-center justify-center">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-pharma-emerald-500 to-pharma-blue-500" />

        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-6">
            <svg className="animate-spin" viewBox="0 0 50 50">
              <circle
                cx="25"
                cy="25"
                r="20"
                stroke="#e0effe"
                strokeWidth="4"
                fill="none"
              />
              <circle
                cx="25"
                cy="25"
                r="20"
                stroke="url(#loadingGradient)"
                strokeWidth="4"
                fill="none"
                strokeDasharray="80, 200"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="loadingGradient">
                  <stop offset="0%" stopColor="#0c8ce9" />
                  <stop offset="100%" stopColor="#4f46e5" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-3 h-3 bg-pharma-blue-600 rounded-full animate-pulse" />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-pharma-gray-800 font-semibold text-lg">
              正在生成您的数据需求画像
            </p>
            <p className="text-pharma-gray-500 text-sm">
              分析您的回答，建立专属画像...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-pharma-gray-50 via-rose-50/30 to-pharma-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-card p-8 max-w-md mx-auto text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-rose-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-pharma-gray-800 mb-2">
            加载失败
          </h2>
          <p className="text-pharma-gray-600 mb-6">{error}</p>
          <Link
            href="/"
            className="inline-block px-6 py-3 bg-pharma-blue-600 text-white font-semibold rounded-xl hover:bg-pharma-blue-700 transition-colors shadow-card"
          >
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-pharma-gray-50 via-pharma-emerald-50/30 to-pharma-blue-50 py-12 px-4">
      {/* Success indicator stripe */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-pharma-emerald-500 to-pharma-blue-500" />

      <div className="relative max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">✨</div>
          <h1 className="text-3xl sm:text-4xl font-bold text-pharma-gray-800 mb-2">
            您的数据需求画像
          </h1>
          <p className="text-pharma-gray-600">
            基于您的回答，我们为您生成了以下数据需求分析
          </p>
        </div>

        {/* Profile Card */}
        <ProfileCard
          companyType={profile.companyType}
          focusStages={profile.focusStages}
          dataTypes={profile.dataTypes}
          granularity={profile.granularity}
          complianceLevel={profile.complianceLevel}
          budgetLevel={profile.budgetLevel}
          confidenceScore={profile.confidenceScore}
        />

        {/* Actions */}
        <div className="mt-8 space-y-4">
          {/* Success message after contact submission */}
          {contactSubmitted && (
            <div className="p-4 bg-pharma-emerald-50 border-2 border-pharma-emerald-200 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-pharma-emerald-500 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-pharma-emerald-900">提交成功!</p>
                  <p className="text-sm text-pharma-emerald-700 mt-1">
                    感谢您的联系，我们的团队将在1个工作日内与您取得联系。
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Primary action */}
          <button
            className="group relative w-full py-5 px-6 bg-gradient-to-r from-pharma-blue-600 to-pharma-indigo-600 text-white font-semibold rounded-xl shadow-card hover:shadow-elevated transform hover:scale-[1.02] transition-all duration-300 overflow-hidden"
            onClick={() => setShowContactForm(true)}
            disabled={contactSubmitted}
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            <span className="relative flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              {contactSubmitted ? '已提交联系请求' : '联系我们，获取定制方案'}
            </span>
          </button>

          {/* Tertiary action */}
          <Link
            href="/"
            className="block w-full py-4 text-center text-pharma-gray-600 hover:text-pharma-gray-900 font-medium transition-colors duration-200"
          >
            重新开始问卷
          </Link>
        </div>

        {/* Contact Form Modal */}
        {showContactForm && (
          <ContactForm
            profileId={profile.id}
            onSuccess={() => {
              setShowContactForm(false);
              setContactSubmitted(true);
            }}
            onCancel={() => setShowContactForm(false)}
          />
        )}

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-pharma-gray-500 space-y-1">
          <p>报告 ID: {profile.id.slice(0, 8)}</p>
          <p>生成时间: {new Date(profile.createdAt).toLocaleString('zh-CN')}</p>
        </div>
      </div>
    </div>
  );
}
