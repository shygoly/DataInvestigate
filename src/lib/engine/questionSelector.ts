// src/lib/engine/questionSelector.ts
import { Question, TriggerRule } from '@prisma/client';
import { TriggerCondition } from '@/types';
import { evaluateTriggerCondition, EvaluationContext } from './triggerEvaluator';

type QuestionWithRules = Question & {
  triggerRules: TriggerRule[];
};

/**
 * Get the next question to show based on context
 */
export function selectNextQuestion(
  questions: QuestionWithRules[],
  context: EvaluationContext,
  answeredQuestionIds: Set<string>
): Question | null {
  // Filter out already answered questions
  const unansweredQuestions = questions.filter(q => !answeredQuestionIds.has(q.id));

  if (unansweredQuestions.length === 0) {
    return null;
  }

  // Sort questions by category order and orderIndex
  const sortedQuestions = [...unansweredQuestions].sort((a, b) => {
    // First sort by category (A-H)
    const categoryCompare = getCategoryOrder(a.category).localeCompare(getCategoryOrder(b.category));
    if (categoryCompare !== 0) return categoryCompare;

    // Then by orderIndex within category
    return a.orderIndex - b.orderIndex;
  });

  // Find first question that passes trigger rules
  for (const question of sortedQuestions) {
    if (shouldShowQuestion(question, context)) {
      return question;
    }
  }

  // No more questions match criteria
  return null;
}

/**
 * Get all applicable questions for the context (for progress calculation)
 */
export function getApplicableQuestions(
  questions: QuestionWithRules[],
  context: EvaluationContext
): Question[] {
  return questions.filter(q => shouldShowQuestion(q, context));
}

/**
 * Check if a question should be shown based on its trigger rules
 */
export function shouldShowQuestion(
  question: QuestionWithRules,
  context: EvaluationContext
): boolean {
  // Questions with no trigger rules are always shown
  if (question.triggerRules.length === 0) {
    return true;
  }

  // Sort trigger rules by priority (higher first)
  const sortedRules = [...question.triggerRules].sort((a, b) => b.priority - a.priority);

  // Evaluate rules in priority order - first passing rule activates
  for (const rule of sortedRules) {
    const conditions = rule.conditions as unknown as TriggerCondition;

    if (evaluateTriggerCondition(conditions, context)) {
      return true;
    }
  }

  // No trigger rules passed
  return false;
}

/**
 * Get category order string (for sorting)
 */
function getCategoryOrder(category: string): string {
  const order: Record<string, string> = {
    'A_ENTERPRISE': '01',
    'B_RND': '02',
    'C_CLINICAL': '03',
    'D_MARKET_ACCESS': '04',
    'E_COMMERCIAL': '05',
    'F_COMPETITION': '06',
    'G_GOVERNANCE': '07',
    'H_BUDGET': '08',
  };
  return order[category] || '99';
}

/**
 * Get remaining question count estimate
 */
export function estimateRemainingQuestions(
  questions: QuestionWithRules[],
  context: EvaluationContext,
  answeredQuestionIds: Set<string>
): number {
  const applicableQuestions = getApplicableQuestions(questions, context);
  const remaining = applicableQuestions.filter(q => !answeredQuestionIds.has(q.id));
  return remaining.length;
}

/**
 * Check if questionnaire is complete
 */
export function isQuestionnaireComplete(
  questions: QuestionWithRules[],
  context: EvaluationContext,
  answeredQuestionIds: Set<string>
): boolean {
  // Check if all required questions have been answered
  const requiredQuestions = questions.filter(q => q.isRequired);
  const allRequiredAnswered = requiredQuestions.every(q => answeredQuestionIds.has(q.id));

  if (!allRequiredAnswered) {
    return false;
  }

  // Check if there are any more applicable questions to answer
  const nextQuestion = selectNextQuestion(questions, context, answeredQuestionIds);
  return nextQuestion === null;
}

/**
 * Get questions by category
 */
export function getQuestionsByCategory(
  questions: Question[]
): Map<string, Question[]> {
  const categoryMap = new Map<string, Question[]>();

  for (const question of questions) {
    const existing = categoryMap.get(question.category) || [];
    existing.push(question);
    categoryMap.set(question.category, existing);
  }

  return categoryMap;
}
