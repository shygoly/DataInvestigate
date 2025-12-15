// src/lib/engine/progressCalculator.ts
import { Question, TriggerRule } from '@prisma/client';
import { EvaluationContext } from './triggerEvaluator';
import { getApplicableQuestions } from './questionSelector';

type QuestionWithRules = Question & {
  triggerRules: TriggerRule[];
};

export interface ProgressInfo {
  answered: number;
  total: number;
  percentage: number;
  currentCategory: string | null;
  remainingCategories: string[];
}

/**
 * Calculate questionnaire progress
 */
export function calculateProgress(
  questions: QuestionWithRules[],
  context: EvaluationContext,
  answeredQuestionIds: Set<string>,
  currentQuestionId?: string
): ProgressInfo {
  // Get all questions that should be shown based on context
  const applicableQuestions = getApplicableQuestions(questions, context);

  const answered = applicableQuestions.filter(q => answeredQuestionIds.has(q.id)).length;
  const total = applicableQuestions.length;

  // Calculate percentage (avoid division by zero)
  const percentage = total > 0 ? Math.round((answered / total) * 100) : 0;

  // Get current category from current question
  const currentQuestion = currentQuestionId
    ? questions.find(q => q.id === currentQuestionId)
    : null;
  const currentCategory = currentQuestion?.category || null;

  // Get remaining categories
  const remainingCategories = getRemainingCategories(applicableQuestions, answeredQuestionIds);

  return {
    answered,
    total,
    percentage,
    currentCategory,
    remainingCategories,
  };
}

/**
 * Get list of categories that still have unanswered questions
 */
function getRemainingCategories(
  applicableQuestions: Question[],
  answeredQuestionIds: Set<string>
): string[] {
  const categorySet = new Set<string>();

  for (const question of applicableQuestions) {
    if (!answeredQuestionIds.has(question.id)) {
      categorySet.add(question.category);
    }
  }

  // Sort categories by order
  const order = ['A_ENTERPRISE', 'B_RND', 'C_CLINICAL', 'D_MARKET_ACCESS', 'E_COMMERCIAL', 'F_COMPETITION', 'G_GOVERNANCE', 'H_BUDGET'];
  return order.filter(cat => categorySet.has(cat));
}

/**
 * Get category display name in Chinese
 */
export function getCategoryDisplayName(category: string): string {
  const names: Record<string, string> = {
    'A_ENTERPRISE': '企业背景',
    'B_RND': '研发',
    'C_CLINICAL': '临床',
    'D_MARKET_ACCESS': '市场准入',
    'E_COMMERCIAL': '商业化',
    'F_COMPETITION': '竞争分析',
    'G_GOVERNANCE': '数据治理',
    'H_BUDGET': '预算',
  };
  return names[category] || category;
}

/**
 * Estimate completion time based on remaining questions
 */
export function estimateRemainingTime(remainingQuestions: number): string {
  // Assume ~20 seconds per question on average
  const seconds = remainingQuestions * 20;

  if (seconds < 60) {
    return '不到1分钟';
  } else if (seconds < 120) {
    return '约1分钟';
  } else if (seconds < 180) {
    return '约2分钟';
  } else {
    return '约3分钟';
  }
}

/**
 * Get progress bar segments by category
 */
export interface CategoryProgress {
  category: string;
  displayName: string;
  total: number;
  answered: number;
  isActive: boolean;
}

export function getCategoryProgress(
  questions: QuestionWithRules[],
  context: EvaluationContext,
  answeredQuestionIds: Set<string>,
  currentCategory?: string
): CategoryProgress[] {
  const applicableQuestions = getApplicableQuestions(questions, context);

  // Group by category
  const categoryMap = new Map<string, { total: number; answered: number }>();

  for (const question of applicableQuestions) {
    const current = categoryMap.get(question.category) || { total: 0, answered: 0 };
    current.total++;
    if (answeredQuestionIds.has(question.id)) {
      current.answered++;
    }
    categoryMap.set(question.category, current);
  }

  // Convert to array sorted by category order
  const order = ['A_ENTERPRISE', 'B_RND', 'C_CLINICAL', 'D_MARKET_ACCESS', 'E_COMMERCIAL', 'F_COMPETITION', 'G_GOVERNANCE', 'H_BUDGET'];

  return order
    .filter(cat => categoryMap.has(cat))
    .map(cat => ({
      category: cat,
      displayName: getCategoryDisplayName(cat),
      total: categoryMap.get(cat)!.total,
      answered: categoryMap.get(cat)!.answered,
      isActive: cat === currentCategory,
    }));
}
