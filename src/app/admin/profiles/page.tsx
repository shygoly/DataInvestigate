// src/app/admin/profiles/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DataTable, { Column } from '@/components/admin/DataTable';
import Pagination from '@/components/admin/Pagination';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

interface Profile {
  id: string;
  sessionId: string;
  companyType: string | null;
  sessionStatus: string;
  focusStages: string[];
  dataTypes: string[];
  granularity: string | null;
  complianceLevel: string;
  budgetLevel: string;
  confidenceScore: number;
  contactRequestsCount: number;
  createdAt: string;
}

const ITEMS_PER_PAGE = 20;

const complianceLevelLabels: Record<string, string> = {
  LOW: '低',
  MEDIUM: '中',
  HIGH: '高',
};

const budgetLevelLabels: Record<string, string> = {
  PILOT: '试点 (<10万)',
  PROJECT: '项目级 (10-50万)',
  SYSTEM: '系统级 (50万+)',
  UNDECIDED: '不确定',
};

export default function ProfilesPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Profile | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchProfiles = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        limit: String(ITEMS_PER_PAGE),
        offset: String((currentPage - 1) * ITEMS_PER_PAGE),
      });

      const response = await fetch(`/api/admin/profiles?${params}`);
      if (response.ok) {
        const data = await response.json();
        setProfiles(data.profiles);
        setTotal(data.total);
      }
    } catch (error) {
      console.error('Failed to fetch profiles:', error);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  const handleDelete = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/admin/profiles/${deleteTarget.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setDeleteTarget(null);
        fetchProfiles();
      }
    } catch (error) {
      console.error('Failed to delete profile:', error);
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
    });
  };

  const columns: Column<Profile>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (profile) => (
        <span className="font-mono text-sm text-gray-600">
          {profile.id.substring(0, 8)}...
        </span>
      ),
    },
    {
      key: 'companyType',
      header: '企业类型',
      render: (profile) => (
        <span className="text-gray-600">{profile.companyType || '-'}</span>
      ),
    },
    {
      key: 'focusStages',
      header: '关注阶段',
      render: (profile) => (
        <div className="max-w-xs truncate text-sm text-gray-600">
          {profile.focusStages.length > 0 ? profile.focusStages.join(', ') : '-'}
        </div>
      ),
    },
    {
      key: 'complianceLevel',
      header: '合规级别',
      render: (profile) => (
        <span
          className={`px-2 py-0.5 rounded text-xs font-medium ${
            profile.complianceLevel === 'HIGH'
              ? 'bg-red-100 text-red-700'
              : profile.complianceLevel === 'MEDIUM'
              ? 'bg-yellow-100 text-yellow-700'
              : 'bg-green-100 text-green-700'
          }`}
        >
          {complianceLevelLabels[profile.complianceLevel] || profile.complianceLevel}
        </span>
      ),
    },
    {
      key: 'budgetLevel',
      header: '预算级别',
      render: (profile) => (
        <span className="text-sm text-gray-600">
          {budgetLevelLabels[profile.budgetLevel] || profile.budgetLevel}
        </span>
      ),
    },
    {
      key: 'confidenceScore',
      header: '置信度',
      render: (profile) => (
        <div className="flex items-center">
          <div className="w-16 h-2 bg-gray-200 rounded-full mr-2">
            <div
              className="h-2 bg-blue-500 rounded-full"
              style={{ width: `${profile.confidenceScore * 100}%` }}
            ></div>
          </div>
          <span className="text-sm text-gray-600">
            {(profile.confidenceScore * 100).toFixed(0)}%
          </span>
        </div>
      ),
    },
    {
      key: 'contactRequestsCount',
      header: '联系请求',
      render: (profile) => (
        <span className="text-gray-600">{profile.contactRequestsCount}</span>
      ),
    },
    {
      key: 'createdAt',
      header: '创建时间',
      render: (profile) => (
        <span className="text-gray-500 text-sm">{formatDate(profile.createdAt)}</span>
      ),
    },
    {
      key: 'actions',
      header: '操作',
      render: (profile) => (
        <div className="flex items-center space-x-2">
          <Link
            href={`/admin/sessions/${profile.sessionId}`}
            className="text-blue-600 hover:text-blue-700 text-sm"
          >
            查看会话
          </Link>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setDeleteTarget(profile);
            }}
            className="text-red-600 hover:text-red-700 text-sm"
          >
            删除
          </button>
        </div>
      ),
    },
  ];

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">用户档案</h1>
        <span className="text-sm text-gray-500">共 {total} 条记录</span>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={profiles}
        keyField="id"
        isLoading={isLoading}
        emptyMessage="暂无档案数据"
      />

      {/* Pagination */}
      {total > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={total}
          itemsPerPage={ITEMS_PER_PAGE}
          onPageChange={setCurrentPage}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="删除档案"
        message="确定要删除此用户档案吗？此操作将同时删除所有相关的联系请求，且不可恢复。"
        confirmText="删除"
        cancelText="取消"
        confirmVariant="danger"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
