// src/types/index.ts

// ============================================
// Question & Trigger Types
// ============================================

export type CompanyType =
  | '创新药'
  | '仿制药'
  | '医疗器械'
  | 'CRO'
  | '商保/支付方'
  | '其他';

export type Stage =
  | '研发'
  | '临床试验'
  | '市场准入/定价'
  | '商业化/销售'
  | '竞争分析';

export interface QuestionOption {
  value: string;
  label: string;
}

export interface TriggerCondition {
  type: 'AND' | 'OR';
  rules: TriggerRuleItem[];
}

export interface TriggerRuleItem {
  field: 'company_type' | 'stage' | 'answer';
  operator: 'in' | 'not_in' | 'equals' | 'contains';
  value: string | string[];
  questionRef?: string; // Question code for answer-based rules
}

// ============================================
// Session & Answer Types
// ============================================

export interface SessionContext {
  sessionId: string;
  companyType: CompanyType | null;
  stages: Stage[];
  answeredQuestions: string[]; // Question codes
}

export interface AnswerInput {
  questionId: string;
  selectedOptions: string[];
  isSkipped?: boolean;
}

// ============================================
// Profile Types
// ============================================

export interface ProfileData {
  focusStages: string[];
  dataTypes: string[];
  granularity: string | null;
  complianceLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  budgetLevel: 'PILOT' | 'PROJECT' | 'SYSTEM' | 'UNDECIDED';
  confidenceScore: number;
}

export interface ProfileCalculationDetails {
  totalWeight: number;
  earnedWeight: number;
  skippedQuestions: string[];
  sensitiveDataRequested: boolean;
}

// ============================================
// Contact Types
// ============================================

export interface ContactRequestInput {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  message?: string;
}

// ============================================
// API Response Types
// ============================================

export interface NextQuestionResponse {
  question: QuestionWithOptions | null;
  progress: {
    answered: number;
    total: number;
    percentage: number;
  };
  isComplete: boolean;
}

export interface QuestionWithOptions {
  id: string;
  code: string;
  category: string;
  text: string;
  type: 'SINGLE_CHOICE' | 'MULTI_CHOICE';
  options: QuestionOption[];
  weight: number;
  isRequired: boolean;
}

export interface ProfileResponse {
  profile: ProfileData;
  sessionId: string;
}

// ============================================
// API Error Types
// ============================================

export interface ApiError {
  error: string;
  message: string;
  details?: Record<string, unknown>;
}

// ============================================
// Prisma JSON Field Types
// ============================================

export type QuestionOptionsJson = QuestionOption[];
export type TriggerConditionsJson = TriggerCondition;
