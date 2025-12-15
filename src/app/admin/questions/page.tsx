// src/app/admin/questions/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import DataTable, { Column } from '@/components/admin/DataTable';
import Pagination from '@/components/admin/Pagination';
import ConfirmDialog from '@/components/admin/ConfirmDialog';
import QuestionForm from '@/components/admin/QuestionForm';

interface QuestionOption {
  value: string;
  label: string;
}

interface Question {
  id: string;
  code: string;
  category: string;
  text: string;
  type: string;
  options: QuestionOption[];
  weight: number;
  sensitivityLevel: string;
  isRequired: boolean;
  orderIndex: number;
  answersCount: number;
  triggerRulesCount: number;
  createdAt: string;
  updatedAt: string;
}

const ITEMS_PER_PAGE = 50;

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

const categoryOptions = [
  { value: '', label: '全部分类' },
  { value: 'A_ENTERPRISE', label: 'A - 企业背景' },
  { value: 'B_RND', label: 'B - 研发' },
  { value: 'C_CLINICAL', label: 'C - 临床' },
  { value: 'D_MARKET_ACCESS', label: 'D - 市场准入' },
  { value: 'E_COMMERCIAL', label: 'E - 商业化' },
  { value: 'F_COMPETITION', label: 'F - 竞争分析' },
  { value: 'G_GOVERNANCE', label: 'G - 数据治理' },
  { value: 'H_BUDGET', label: 'H - 预算' },
];

export default function QuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Question | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Question | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchQuestions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        limit: String(ITEMS_PER_PAGE),
        offset: String((currentPage - 1) * ITEMS_PER_PAGE),
      });
      if (categoryFilter) {
        params.set('category', categoryFilter);
      }

      const response = await fetch(`/api/admin/questions?${params}`);
      if (response.ok) {
        const data = await response.json();
        setQuestions(data.questions);
        setTotal(data.total);
      }
    } catch (error) {
      console.error('Failed to fetch questions:', error);
      setError('Failed to load questions');
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, categoryFilter]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleCreate = async (data: Omit<Question, 'id' | 'answersCount' | 'triggerRulesCount' | 'createdAt' | 'updatedAt'>) => {
    try {
      const response = await fetch('/api/admin/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || 'Failed to create question');
      }

      setShowForm(false);
      fetchQuestions();
    } catch (error) {
      console.error('Failed to create question:', error);
      throw error;
    }
  };

  const handleUpdate = async (data: Omit<Question, 'id' | 'answersCount' | 'triggerRulesCount' | 'createdAt' | 'updatedAt'>) => {
    if (!editTarget) return;

    try {
      const response = await fetch(`/api/admin/questions/${editTarget.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || 'Failed to update question');
      }

      setEditTarget(null);
      fetchQuestions();
    } catch (error) {
      console.error('Failed to update question:', error);
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/questions/${deleteTarget.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || 'Failed to delete question');
      }

      setDeleteTarget(null);
      fetchQuestions();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to delete question');
      console.error('Failed to delete question:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: Column<Question>[] = [
    {
      key: 'code',
      header: '代码',
      render: (question) => (
        <span className="font-mono text-sm font-medium text-gray-900">
          {question.code}
        </span>
      ),
    },
    {
      key: 'category',
      header: '分类',
      render: (question) => (
        <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded">
          {categoryLabels[question.category] || question.category}
        </span>
      ),
    },
    {
      key: 'text',
      header: '问题文本',
      render: (question) => (
        <div className="max-w-md truncate text-sm text-gray-600" title={question.text}>
          {question.text}
        </div>
      ),
    },
    {
      key: 'type',
      header: '类型',
      render: (question) => (
        <span className="text-sm text-gray-600">
          {question.type === 'SINGLE_CHOICE' ? '单选' : '多选'}
        </span>
      ),
    },
    {
      key: 'weight',
      header: '权重',
      render: (question) => (
        <span className="text-sm text-gray-600">{question.weight}</span>
      ),
    },
    {
      key: 'sensitivityLevel',
      header: '敏感级别',
      render: (question) => (
        <span
          className={`px-2 py-0.5 rounded text-xs font-medium ${
            question.sensitivityLevel === 'HIGH'
              ? 'bg-red-100 text-red-700'
              : question.sensitivityLevel === 'MEDIUM'
              ? 'bg-yellow-100 text-yellow-700'
              : 'bg-green-100 text-green-700'
          }`}
        >
          {question.sensitivityLevel === 'HIGH'
            ? '高'
            : question.sensitivityLevel === 'MEDIUM'
            ? '中'
            : '低'}
        </span>
      ),
    },
    {
      key: 'answersCount',
      header: '答题数',
      render: (question) => (
        <span className="text-sm text-gray-500">{question.answersCount}</span>
      ),
    },
    {
      key: 'actions',
      header: '操作',
      render: (question) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setEditTarget(question);
            }}
            className="text-blue-600 hover:text-blue-700 text-sm"
          >
            编辑
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setDeleteTarget(question);
            }}
            className="text-red-600 hover:text-red-700 text-sm"
            disabled={question.answersCount > 0}
            title={question.answersCount > 0 ? '无法删除有答题记录的问题' : ''}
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
        <h1 className="text-2xl font-bold text-gray-900">问题库</h1>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
        >
          新增问题
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">分类筛选:</label>
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {categoryOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className="text-sm text-gray-500">共 {total} 个问题</span>
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={questions}
        keyField="id"
        isLoading={isLoading}
        emptyMessage="暂无问题数据"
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

      {/* Create Form */}
      <QuestionForm
        isOpen={showForm}
        onSubmit={handleCreate}
        onCancel={() => setShowForm(false)}
      />

      {/* Edit Form */}
      <QuestionForm
        isOpen={!!editTarget}
        initialData={editTarget || undefined}
        onSubmit={handleUpdate}
        onCancel={() => setEditTarget(null)}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="删除问题"
        message={`确定要删除问题 "${deleteTarget?.code}" 吗？此操作不可恢复。`}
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
