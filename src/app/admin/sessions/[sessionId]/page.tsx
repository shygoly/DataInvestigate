// src/app/admin/sessions/[sessionId]/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import StatusBadge from '@/components/admin/StatusBadge';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

interface QuestionOption {
  value: string;
  label: string;
}

interface Answer {
  id: string;
  questionCode: string;
  questionText: string;
  questionCategory: string;
  questionOptions: QuestionOption[];
  selectedOptions: string[];
  isSkipped: boolean;
  createdAt: string;
}

interface Profile {
  id: string;
  focusStages: string[];
  dataTypes: string[];
  granularity: string | null;
  complianceLevel: string;
  budgetLevel: string;
  confidenceScore: number;
  createdAt: string;
}

interface SessionDetail {
  id: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  companyType: string | null;
  stages: string[];
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  expiresAt: string;
}

interface PageParams {
  sessionId: string;
}

const categoryLabels: Record<string, string> = {
  A_ENTERPRISE: '企业背景',
  B_RND: '研发',
  C_CLINICAL: '临床',
  D_MARKET_ACCESS: '市场准入',
  E_COMMERCIAL: '商业化',
  F_COMPETITION: '竞争分析',
  G_GOVERNANCE: '数据治理',
  H_BUDGET: '预算',
};

export default function SessionDetailPage({ params }: { params: PageParams }) {
  const { sessionId } = params;
  const router = useRouter();
  const [session, setSession] = useState<SessionDetail | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchSessionDetail = useCallback(async () => {
    try {
      const response = await fetch(`/api/admin/sessions/${sessionId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch session');
      }
      const data = await response.json();
      setSession(data.session);
      setAnswers(data.answers);
      setProfile(data.profile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    fetchSessionDetail();
  }, [fetchSessionDetail]);

  const handleStatusChange = async (newStatus: string) => {
    try {
      const response = await fetch(`/api/admin/sessions/${sessionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        const data = await response.json();
        setSession((prev) =>
          prev
            ? {
                ...prev,
                status: data.session.status,
                updatedAt: data.session.updatedAt,
                completedAt: data.session.completedAt,
              }
            : null
        );
      }
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/admin/sessions/${sessionId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        router.push('/admin/sessions');
      }
    } catch (error) {
      console.error('Failed to delete session:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const getSelectedLabels = (answer: Answer) => {
    const options = answer.questionOptions as QuestionOption[];
    return answer.selectedOptions.map((value) => {
      const option = options.find((o) => o.value === value);
      return option?.label || value;
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="bg-white rounded-lg p-6 space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="space-y-6">
        <div className="bg-red-50 text-red-700 p-4 rounded-lg">
          {error || '会话不存在'}
        </div>
        <Link href="/admin/sessions" className="text-blue-600 hover:text-blue-700">
          返回会话列表
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            href="/admin/sessions"
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">会话详情</h1>
        </div>
        <button
          onClick={() => setShowDeleteDialog(true)}
          className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg"
        >
          删除会话
        </button>
      </div>

      {/* Session Info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">基本信息</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-500">会话 ID</label>
            <p className="font-mono text-sm">{session.id}</p>
          </div>
          <div>
            <label className="text-sm text-gray-500">状态</label>
            <div className="flex items-center space-x-2 mt-1">
              <StatusBadge status={session.status} type="session" />
              <select
                value={session.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="text-sm border border-gray-300 rounded px-2 py-1"
              >
                <option value="IN_PROGRESS">进行中</option>
                <option value="COMPLETED">已完成</option>
                <option value="ABANDONED">已放弃</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-500">企业类型</label>
            <p>{session.companyType || '-'}</p>
          </div>
          <div>
            <label className="text-sm text-gray-500">业务阶段</label>
            <p>{session.stages.length > 0 ? session.stages.join(', ') : '-'}</p>
          </div>
          <div>
            <label className="text-sm text-gray-500">创建时间</label>
            <p className="text-sm">{formatDate(session.createdAt)}</p>
          </div>
          <div>
            <label className="text-sm text-gray-500">完成时间</label>
            <p className="text-sm">{session.completedAt ? formatDate(session.completedAt) : '-'}</p>
          </div>
        </div>
      </div>

      {/* Answers */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          答题记录 ({answers.length})
        </h2>
        {answers.length === 0 ? (
          <p className="text-gray-500 text-center py-4">暂无答题记录</p>
        ) : (
          <div className="space-y-4">
            {answers.map((answer, index) => (
              <div
                key={answer.id}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-500">
                      #{index + 1}
                    </span>
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                      {answer.questionCode}
                    </span>
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded">
                      {categoryLabels[answer.questionCategory] || answer.questionCategory}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {formatDate(answer.createdAt)}
                  </span>
                </div>
                <p className="text-gray-900 mb-2">{answer.questionText}</p>
                <div className="mt-2">
                  {answer.isSkipped ? (
                    <span className="text-gray-400 text-sm">跳过 (不清楚)</span>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {getSelectedLabels(answer).map((label, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 bg-green-50 text-green-700 text-sm rounded"
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Profile */}
      {profile && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">用户档案</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-sm text-gray-500">关注阶段</label>
              <p>{profile.focusStages.join(', ') || '-'}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500">数据类型</label>
              <p>{profile.dataTypes.join(', ') || '-'}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500">数据粒度</label>
              <p>{profile.granularity || '-'}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500">合规级别</label>
              <p>{profile.complianceLevel}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500">预算级别</label>
              <p>{profile.budgetLevel}</p>
            </div>
            <div>
              <label className="text-sm text-gray-500">置信度</label>
              <p>{(profile.confidenceScore * 100).toFixed(1)}%</p>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="删除会话"
        message="确定要删除此会话吗？此操作将同时删除所有相关的答案和档案数据，且不可恢复。"
        confirmText="删除"
        cancelText="取消"
        confirmVariant="danger"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </div>
  );
}
