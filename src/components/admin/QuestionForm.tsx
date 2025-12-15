// src/components/admin/QuestionForm.tsx
'use client';

import { useState, useEffect } from 'react';

interface QuestionOption {
  value: string;
  label: string;
}

interface QuestionFormData {
  code: string;
  category: string;
  text: string;
  type: string;
  options: QuestionOption[];
  weight: number;
  sensitivityLevel: string;
  isRequired: boolean;
  orderIndex: number;
}

interface QuestionFormProps {
  isOpen: boolean;
  initialData?: Partial<QuestionFormData> & { id?: string };
  onSubmit: (data: QuestionFormData) => Promise<void>;
  onCancel: () => void;
}

const categoryOptions = [
  { value: 'A_ENTERPRISE', label: 'A - 企业背景' },
  { value: 'B_RND', label: 'B - 研发' },
  { value: 'C_CLINICAL', label: 'C - 临床' },
  { value: 'D_MARKET_ACCESS', label: 'D - 市场准入' },
  { value: 'E_COMMERCIAL', label: 'E - 商业化' },
  { value: 'F_COMPETITION', label: 'F - 竞争分析' },
  { value: 'G_GOVERNANCE', label: 'G - 数据治理' },
  { value: 'H_BUDGET', label: 'H - 预算' },
];

const defaultFormData: QuestionFormData = {
  code: '',
  category: 'A_ENTERPRISE',
  text: '',
  type: 'SINGLE_CHOICE',
  options: [
    { value: '', label: '' },
    { value: '', label: '' },
  ],
  weight: 5,
  sensitivityLevel: 'LOW',
  isRequired: false,
  orderIndex: 0,
};

export default function QuestionForm({
  isOpen,
  initialData,
  onSubmit,
  onCancel,
}: QuestionFormProps) {
  const [formData, setFormData] = useState<QuestionFormData>(defaultFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen && initialData) {
      setFormData({
        ...defaultFormData,
        ...initialData,
        options:
          initialData.options && initialData.options.length > 0
            ? initialData.options
            : defaultFormData.options,
      });
    } else if (isOpen) {
      setFormData(defaultFormData);
    }
    setErrors({});
  }, [isOpen, initialData]);

  const handleChange = (field: keyof QuestionFormData, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleOptionChange = (index: number, field: 'value' | 'label', value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setFormData((prev) => ({ ...prev, options: newOptions }));
  };

  const addOption = () => {
    setFormData((prev) => ({
      ...prev,
      options: [...prev.options, { value: '', label: '' }],
    }));
  };

  const removeOption = (index: number) => {
    if (formData.options.length <= 2) return;
    setFormData((prev) => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== index),
    }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.code.trim()) {
      newErrors.code = '请输入问题代码';
    }
    if (!formData.text.trim()) {
      newErrors.text = '请输入问题文本';
    }
    if (formData.options.length < 2) {
      newErrors.options = '至少需要2个选项';
    }
    const hasEmptyOption = formData.options.some(
      (opt) => !opt.value.trim() || !opt.label.trim()
    );
    if (hasEmptyOption) {
      newErrors.options = '选项的值和标签都不能为空';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Submit failed:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const isEditing = !!initialData?.id;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onCancel} />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              {isEditing ? '编辑问题' : '新增问题'}
            </h2>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-140px)]">
            <div className="px-6 py-4 space-y-4">
              {/* Code and Category */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    问题代码 *
                  </label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => handleChange('code', e.target.value)}
                    placeholder="如: Q-A1"
                    className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.code ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.code && (
                    <p className="mt-1 text-xs text-red-500">{errors.code}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    分类 *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleChange('category', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {categoryOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Question Text */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  问题文本 *
                </label>
                <textarea
                  value={formData.text}
                  onChange={(e) => handleChange('text', e.target.value)}
                  rows={3}
                  placeholder="请输入问题内容..."
                  className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.text ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.text && (
                  <p className="mt-1 text-xs text-red-500">{errors.text}</p>
                )}
              </div>

              {/* Type and Weight */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    类型
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => handleChange('type', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="SINGLE_CHOICE">单选</option>
                    <option value="MULTI_CHOICE">多选</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    权重 (1-10)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={formData.weight}
                    onChange={(e) => handleChange('weight', parseInt(e.target.value) || 5)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Options */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  选项 *
                </label>
                {errors.options && (
                  <p className="mb-2 text-xs text-red-500">{errors.options}</p>
                )}
                <div className="space-y-2">
                  {formData.options.map((option, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={option.value}
                        onChange={(e) => handleOptionChange(index, 'value', e.target.value)}
                        placeholder="值"
                        className="w-1/3 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        value={option.label}
                        onChange={(e) => handleOptionChange(index, 'label', e.target.value)}
                        placeholder="显示文本"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      {formData.options.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeOption(index)}
                          className="p-2 text-red-500 hover:text-red-700"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={addOption}
                  className="mt-2 text-sm text-blue-600 hover:text-blue-700"
                >
                  + 添加选项
                </button>
              </div>

              {/* Sensitivity and Required */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    敏感级别
                  </label>
                  <select
                    value={formData.sensitivityLevel}
                    onChange={(e) => handleChange('sensitivityLevel', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="LOW">低</option>
                    <option value="MEDIUM">中</option>
                    <option value="HIGH">高</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    排序索引
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.orderIndex}
                    onChange={(e) => handleChange('orderIndex', parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Is Required */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isRequired"
                  checked={formData.isRequired}
                  onChange={(e) => handleChange('isRequired', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="isRequired" className="ml-2 text-sm text-gray-700">
                  必填问题
                </label>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
              <button
                type="button"
                onClick={onCancel}
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {isSubmitting ? '保存中...' : isEditing ? '保存修改' : '创建问题'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
