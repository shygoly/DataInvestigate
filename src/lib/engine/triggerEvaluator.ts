// src/lib/engine/triggerEvaluator.ts
import { TriggerCondition, TriggerRuleItem } from '@/types';
import { Answer } from '@prisma/client';

export interface EvaluationContext {
  companyType: string | null;
  stages: string[];
  answers: Map<string, string[]>; // questionCode -> selectedOptions
}

/**
 * Evaluate whether a trigger condition should activate
 */
export function evaluateTriggerCondition(
  condition: TriggerCondition,
  context: EvaluationContext
): boolean {
  if (condition.rules.length === 0) {
    // Empty rules = always show
    return true;
  }

  if (condition.type === 'AND') {
    // All rules must pass
    return condition.rules.every(rule => evaluateRule(rule, context));
  } else {
    // At least one rule must pass (OR)
    return condition.rules.some(rule => evaluateRule(rule, context));
  }
}

/**
 * Evaluate a single rule
 */
function evaluateRule(rule: TriggerRuleItem, context: EvaluationContext): boolean {
  switch (rule.field) {
    case 'company_type':
      return evaluateCompanyTypeRule(rule, context);
    case 'stage':
      return evaluateStageRule(rule, context);
    case 'answer':
      return evaluateAnswerRule(rule, context);
    default:
      console.warn(`Unknown rule field: ${rule.field}`);
      return false;
  }
}

/**
 * Evaluate company_type based rules
 */
function evaluateCompanyTypeRule(
  rule: TriggerRuleItem,
  context: EvaluationContext
): boolean {
  const companyType = context.companyType;

  if (!companyType) {
    // No company type selected yet
    return false;
  }

  const values = normalizeValue(rule.value);

  switch (rule.operator) {
    case 'in':
      return values.includes(companyType);
    case 'not_in':
      return !values.includes(companyType);
    case 'equals':
      return companyType === values[0];
    case 'contains':
      return values.some(v => companyType.includes(v));
    default:
      return false;
  }
}

/**
 * Evaluate stage based rules
 */
function evaluateStageRule(
  rule: TriggerRuleItem,
  context: EvaluationContext
): boolean {
  const selectedStages = context.stages;

  if (selectedStages.length === 0) {
    // No stages selected yet
    return false;
  }

  const values = normalizeValue(rule.value);

  switch (rule.operator) {
    case 'in':
      // At least one selected stage is in the rule values
      return selectedStages.some(stage => values.includes(stage));
    case 'not_in':
      // None of the selected stages are in the rule values
      return !selectedStages.some(stage => values.includes(stage));
    case 'equals':
      // Check if any selected stage equals the value
      return selectedStages.includes(values[0]);
    case 'contains':
      // Check if any selected stage contains any of the values
      return selectedStages.some(stage =>
        values.some(v => stage.includes(v))
      );
    default:
      return false;
  }
}

/**
 * Evaluate answer-based rules
 */
function evaluateAnswerRule(
  rule: TriggerRuleItem,
  context: EvaluationContext
): boolean {
  if (!rule.questionRef) {
    console.warn('Answer rule missing questionRef');
    return false;
  }

  const answeredOptions = context.answers.get(rule.questionRef);

  if (!answeredOptions || answeredOptions.length === 0) {
    // Question not answered yet
    return false;
  }

  const values = normalizeValue(rule.value);

  switch (rule.operator) {
    case 'in':
      // At least one answered option is in the rule values
      return answeredOptions.some(opt => values.includes(opt));
    case 'not_in':
      // None of the answered options are in the rule values
      return !answeredOptions.some(opt => values.includes(opt));
    case 'equals':
      // First answer equals the value
      return answeredOptions[0] === values[0];
    case 'contains':
      // Any answered option contains any rule value
      return answeredOptions.some(opt =>
        values.some(v => opt.includes(v))
      );
    default:
      return false;
  }
}

/**
 * Normalize rule value to array
 */
function normalizeValue(value: string | string[]): string[] {
  return Array.isArray(value) ? value : [value];
}

/**
 * Build evaluation context from session data
 */
export function buildEvaluationContext(
  companyType: string | null,
  stages: string[],
  answers: { questionCode: string; selectedOptions: string[] }[]
): EvaluationContext {
  const answersMap = new Map<string, string[]>();

  for (const answer of answers) {
    answersMap.set(answer.questionCode, answer.selectedOptions);
  }

  return {
    companyType,
    stages,
    answers: answersMap,
  };
}

/**
 * Build context from Prisma Answer records
 */
export function buildContextFromAnswers(
  companyType: string | null,
  stages: string[],
  answers: (Answer & { question: { code: string } })[]
): EvaluationContext {
  const answersMap = new Map<string, string[]>();

  for (const answer of answers) {
    answersMap.set(answer.question.code, answer.selectedOptions);
  }

  return {
    companyType,
    stages,
    answers: answersMap,
  };
}
