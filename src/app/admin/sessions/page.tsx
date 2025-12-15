// src/app/admin/sessions/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DataTable, { Column } from '@/components/admin/DataTable';
import StatusBadge from '@/components/admin/StatusBadge';
import Pagination from '@/components/admin/Pagination';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

interface Session {
  id: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  companyType: string | null;
  stages: string[];
  answersCount: number;
  hasProfile: boolean;
  createdAt: string;
  updatedAt: string;
}

const ITEMS_PER_PAGE = 20;

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Session | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchSessions = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        limit: String(ITEMS_PER_PAGE),
        offset: String((currentPage - 1) * ITEMS_PER_PAGE),
      });
      if (statusFilter) {
        params.set('status', statusFilter);
      }

      const response = await fetch(`/api/admin/sessions?${params}`);
      if (response.ok) {
        const data = await response.json();
        setSessions(data.sessions);
        setTotal(data.total);
      }
    } catch (error) {
      console.error('Failed to fetch sessions:', error);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, statusFilter]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleDelete = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/admin/sessions/${deleteTarget.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setDeleteTarget(null);
        fetchSessions();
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
    });
  };

  const columns: Column<Session>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (session) => (
        <Link
          href={`/admin/sessions/${session.id}`}
          className="text-blue-600 hover:text-blue-700 font-mono text-sm"
        >
          {session.id.substring(0, 8)}...
        </Link>
      ),
    },
    {
      key: 'status',
      header: '状态',
      render: (session) => <StatusBadge status={session.status} type="session" />,
    },
    {
      key: 'companyType',
      header: '企业类型',
      render: (session) => (
        <span className="text-gray-600">{session.companyType || '-'}</span>
      ),
    },
    {
      key: 'answersCount',
      header: '答题数',
      render: (session) => (
        <span className="text-gray-600">{session.answersCount}</span>
      ),
    },
    {
      key: 'hasProfile',
      header: '档案',
      render: (session) =>
        session.hasProfile ? (
          <span className="text-green-600">已生成</span>
        ) : (
          <span className="text-gray-400">-</span>
        ),
    },
    {
      key: 'createdAt',
      header: '创建时间',
      render: (session) => (
        <span className="text-gray-500 text-sm">{formatDate(session.createdAt)}</span>
      ),
    },
    {
      key: 'actions',
      header: '操作',
      render: (session) => (
        <div className="flex items-center space-x-2">
          <Link
            href={`/admin/sessions/${session.id}`}
            className="text-blue-600 hover:text-blue-700 text-sm"
          >
            查看
          </Link>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setDeleteTarget(session);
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
        <h1 className="text-2xl font-bold text-gray-900">问卷会话</h1>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">状态筛选:</label>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">全部</option>
            <option value="IN_PROGRESS">进行中</option>
            <option value="COMPLETED">已完成</option>
            <option value="ABANDONED">已放弃</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={sessions}
        keyField="id"
        isLoading={isLoading}
        emptyMessage="暂无会话数据"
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
        title="删除会话"
        message={`确定要删除会话 ${deleteTarget?.id.substring(0, 8)}... 吗？此操作将同时删除所有相关的答案和档案数据，且不可恢复。`}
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
