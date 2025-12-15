// src/app/admin/page.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import SummaryCard from '@/components/admin/SummaryCard';
import StatusBadge from '@/components/admin/StatusBadge';

interface Stats {
  sessions: {
    total: number;
    inProgress: number;
    completed: number;
    abandoned: number;
  };
  profiles: {
    total: number;
  };
  contacts: {
    total: number;
    pending: number;
    contacted: number;
    converted: number;
    closed: number;
  };
  questions: {
    total: number;
  };
  recentSessions: Array<{
    id: string;
    status: string;
    companyType: string | null;
    answersCount: number;
    createdAt: string;
  }>;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/stats');
      if (!response.ok) {
        throw new Error('Failed to fetch statistics');
      }
      const data = await response.json();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">仪表板</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">仪表板</h1>
        <div className="bg-red-50 text-red-700 p-4 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">仪表板</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard
          title="问卷会话"
          value={stats.sessions.total}
          subtitle={`${stats.sessions.completed} 已完成`}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />

        <SummaryCard
          title="用户档案"
          value={stats.profiles.total}
          subtitle="已生成"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          }
        />

        <SummaryCard
          title="联系请求"
          value={stats.contacts.total}
          subtitle={`${stats.contacts.pending} 待处理`}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          }
        />

        <SummaryCard
          title="问题库"
          value={stats.questions.total}
          subtitle="题目"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      {/* Session Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Session Status */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">会话状态分布</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">进行中</span>
              <div className="flex items-center">
                <div className="w-32 h-2 bg-gray-200 rounded-full mr-3">
                  <div
                    className="h-2 bg-yellow-500 rounded-full"
                    style={{
                      width: `${stats.sessions.total > 0 ? (stats.sessions.inProgress / stats.sessions.total) * 100 : 0}%`,
                    }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900 w-8">{stats.sessions.inProgress}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">已完成</span>
              <div className="flex items-center">
                <div className="w-32 h-2 bg-gray-200 rounded-full mr-3">
                  <div
                    className="h-2 bg-green-500 rounded-full"
                    style={{
                      width: `${stats.sessions.total > 0 ? (stats.sessions.completed / stats.sessions.total) * 100 : 0}%`,
                    }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900 w-8">{stats.sessions.completed}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">已放弃</span>
              <div className="flex items-center">
                <div className="w-32 h-2 bg-gray-200 rounded-full mr-3">
                  <div
                    className="h-2 bg-gray-500 rounded-full"
                    style={{
                      width: `${stats.sessions.total > 0 ? (stats.sessions.abandoned / stats.sessions.total) * 100 : 0}%`,
                    }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900 w-8">{stats.sessions.abandoned}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Status */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">联系请求状态</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">待处理</span>
              <div className="flex items-center">
                <div className="w-32 h-2 bg-gray-200 rounded-full mr-3">
                  <div
                    className="h-2 bg-yellow-500 rounded-full"
                    style={{
                      width: `${stats.contacts.total > 0 ? (stats.contacts.pending / stats.contacts.total) * 100 : 0}%`,
                    }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900 w-8">{stats.contacts.pending}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">已联系</span>
              <div className="flex items-center">
                <div className="w-32 h-2 bg-gray-200 rounded-full mr-3">
                  <div
                    className="h-2 bg-blue-500 rounded-full"
                    style={{
                      width: `${stats.contacts.total > 0 ? (stats.contacts.contacted / stats.contacts.total) * 100 : 0}%`,
                    }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900 w-8">{stats.contacts.contacted}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">已转化</span>
              <div className="flex items-center">
                <div className="w-32 h-2 bg-gray-200 rounded-full mr-3">
                  <div
                    className="h-2 bg-green-500 rounded-full"
                    style={{
                      width: `${stats.contacts.total > 0 ? (stats.contacts.converted / stats.contacts.total) * 100 : 0}%`,
                    }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900 w-8">{stats.contacts.converted}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">最近会话</h2>
          <Link
            href="/admin/sessions"
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            查看全部
          </Link>
        </div>
        {stats.recentSessions.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">暂无会话数据</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left text-xs font-medium text-gray-500 uppercase py-2">ID</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase py-2">状态</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase py-2">企业类型</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase py-2">答题数</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase py-2">创建时间</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentSessions.map((session) => (
                  <tr key={session.id} className="border-b border-gray-100 last:border-0">
                    <td className="py-3">
                      <Link
                        href={`/admin/sessions/${session.id}`}
                        className="text-sm text-blue-600 hover:text-blue-700 font-mono"
                      >
                        {session.id.substring(0, 8)}...
                      </Link>
                    </td>
                    <td className="py-3">
                      <StatusBadge status={session.status as 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED'} type="session" />
                    </td>
                    <td className="py-3 text-sm text-gray-600">
                      {session.companyType || '-'}
                    </td>
                    <td className="py-3 text-sm text-gray-600">
                      {session.answersCount}
                    </td>
                    <td className="py-3 text-sm text-gray-500">
                      {formatDate(session.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
