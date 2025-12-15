// src/app/admin/contacts/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DataTable, { Column } from '@/components/admin/DataTable';
import StatusBadge from '@/components/admin/StatusBadge';
import Pagination from '@/components/admin/Pagination';
import ConfirmDialog from '@/components/admin/ConfirmDialog';

interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  message: string | null;
  status: 'PENDING' | 'CONTACTED' | 'CONVERTED' | 'CLOSED';
  profileId: string;
  sessionId: string;
  complianceLevel: string;
  budgetLevel: string;
  confidenceScore: number;
  createdAt: string;
  updatedAt: string;
}

const ITEMS_PER_PAGE = 20;

const statusOptions = [
  { value: '', label: '全部' },
  { value: 'PENDING', label: '待处理' },
  { value: 'CONTACTED', label: '已联系' },
  { value: 'CONVERTED', label: '已转化' },
  { value: 'CLOSED', label: '已关闭' },
];

const budgetLevelLabels: Record<string, string> = {
  PILOT: '试点',
  PROJECT: '项目级',
  SYSTEM: '系统级',
  UNDECIDED: '不确定',
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchContacts = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        limit: String(ITEMS_PER_PAGE),
        offset: String((currentPage - 1) * ITEMS_PER_PAGE),
      });
      if (statusFilter) {
        params.set('status', statusFilter);
      }

      const response = await fetch(`/api/admin/contacts?${params}`);
      if (response.ok) {
        const data = await response.json();
        setContacts(data.contacts);
        setTotal(data.total);
      }
    } catch (error) {
      console.error('Failed to fetch contacts:', error);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, statusFilter]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const handleStatusChange = async (contactId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/admin/contacts/${contactId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        setContacts((prev) =>
          prev.map((contact) =>
            contact.id === contactId
              ? { ...contact, status: newStatus as Contact['status'] }
              : contact
          )
        );
      }
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/admin/contacts/${deleteTarget.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setDeleteTarget(null);
        fetchContacts();
      }
    } catch (error) {
      console.error('Failed to delete contact:', error);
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

  const columns: Column<Contact>[] = [
    {
      key: 'name',
      header: '姓名',
      render: (contact) => (
        <span className="font-medium text-gray-900">{contact.name}</span>
      ),
    },
    {
      key: 'email',
      header: '邮箱',
      render: (contact) => (
        <a
          href={`mailto:${contact.email}`}
          className="text-blue-600 hover:text-blue-700"
        >
          {contact.email}
        </a>
      ),
    },
    {
      key: 'phone',
      header: '电话',
      render: (contact) => (
        <span className="text-gray-600">{contact.phone || '-'}</span>
      ),
    },
    {
      key: 'company',
      header: '公司',
      render: (contact) => (
        <span className="text-gray-600">{contact.company || '-'}</span>
      ),
    },
    {
      key: 'budgetLevel',
      header: '预算级别',
      render: (contact) => (
        <span className="text-sm text-gray-600">
          {budgetLevelLabels[contact.budgetLevel] || contact.budgetLevel}
        </span>
      ),
    },
    {
      key: 'status',
      header: '状态',
      render: (contact) => (
        <div className="flex items-center space-x-2">
          <StatusBadge status={contact.status} type="contact" />
          <select
            value={contact.status}
            onChange={(e) => handleStatusChange(contact.id, e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className="text-xs border border-gray-300 rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="PENDING">待处理</option>
            <option value="CONTACTED">已联系</option>
            <option value="CONVERTED">已转化</option>
            <option value="CLOSED">已关闭</option>
          </select>
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: '提交时间',
      render: (contact) => (
        <span className="text-gray-500 text-sm">{formatDate(contact.createdAt)}</span>
      ),
    },
    {
      key: 'actions',
      header: '操作',
      render: (contact) => (
        <div className="flex items-center space-x-2">
          <Link
            href={`/admin/sessions/${contact.sessionId}`}
            className="text-blue-600 hover:text-blue-700 text-sm"
          >
            查看会话
          </Link>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setDeleteTarget(contact);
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
        <h1 className="text-2xl font-bold text-gray-900">联系请求</h1>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">状态筛选:</label>
          <div className="flex space-x-2">
            {statusOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  setStatusFilter(option.value);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                  statusFilter === option.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={contacts}
        keyField="id"
        isLoading={isLoading}
        emptyMessage="暂无联系请求"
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
        title="删除联系请求"
        message={`确定要删除 ${deleteTarget?.name} 的联系请求吗？此操作不可恢复。`}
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
