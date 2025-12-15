// src/lib/utils/confidence.ts
import { Answer, Question } from '@prisma/client';

/**
 * Calculate confidence score based on answered questions and their weights
 *
 * Formula: confidence = sum(answered_weight * answer_quality) / sum(total_applicable_weight)
 * where answer_quality = 1.0 for definite answer, 0.3 for "unclear"
 */
export function calculateConfidenceScore(
  answers: (Answer & { question: Question })[],
  applicableQuestions: Question[]
): number {
  if (applicableQuestions.length === 0) {
    return 0;
  }

  // Calculate total possible weight from applicable questions
  const totalWeight = applicableQuestions.reduce((sum, q) => sum + q.weight, 0);

  if (totalWeight === 0) {
    return 0;
  }

  // Calculate earned weight based on answers
  let earnedWeight = 0;

  for (const answer of answers) {
    const question = answer.question;

    if (answer.isSkipped) {
      // Skipped questions contribute 30% of weight
      earnedWeight += question.weight * 0.3;
    } else if (hasUnclearOption(answer.selectedOptions)) {
      // "Unclear" answers contribute 30% of weight
      earnedWeight += question.weight * 0.3;
    } else {
      // Definite answers contribute full weight
      earnedWeight += question.weight * 1.0;
    }
  }

  // Normalize to 0-1 range
  const confidence = earnedWeight / totalWeight;

  // Clamp to valid range
  return Math.max(0, Math.min(1, confidence));
}

/**
 * Check if any selected option indicates "unclear"
 */
function hasUnclearOption(selectedOptions: string[]): boolean {
  const unclearIndicators = ['unclear', '不清楚', 'unsure', '不确定'];
  return selectedOptions.some(opt =>
    unclearIndicators.some(indicator =>
      opt.toLowerCase().includes(indicator)
    )
  );
}

/**
 * Get confidence level label based on score
 */
export function getConfidenceLabel(score: number): string {
  if (score >= 0.8) return '高';
  if (score >= 0.5) return '中';
  return '低';
}

/**
 * Calculate detail breakdown for debugging/display
 */
export interface ConfidenceDetails {
  totalWeight: number;
  earnedWeight: number;
  score: number;
  label: string;
  skippedCount: number;
  unclearCount: number;
  answeredCount: number;
}

export function calculateConfidenceDetails(
  answers: (Answer & { question: Question })[],
  applicableQuestions: Question[]
): ConfidenceDetails {
  const totalWeight = applicableQuestions.reduce((sum, q) => sum + q.weight, 0);

  let earnedWeight = 0;
  let skippedCount = 0;
  let unclearCount = 0;
  let answeredCount = 0;

  for (const answer of answers) {
    const question = answer.question;

    if (answer.isSkipped) {
      earnedWeight += question.weight * 0.3;
      skippedCount++;
    } else if (hasUnclearOption(answer.selectedOptions)) {
      earnedWeight += question.weight * 0.3;
      unclearCount++;
    } else {
      earnedWeight += question.weight * 1.0;
      answeredCount++;
    }
  }

  const score = totalWeight > 0 ? Math.max(0, Math.min(1, earnedWeight / totalWeight)) : 0;

  return {
    totalWeight,
    earnedWeight,
    score,
    label: getConfidenceLabel(score),
    skippedCount,
    unclearCount,
    answeredCount,
  };
}
