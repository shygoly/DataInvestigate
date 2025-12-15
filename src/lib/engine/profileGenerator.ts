// src/lib/engine/profileGenerator.ts
import { Answer, Question, Session } from '@prisma/client';
import { ProfileData, ProfileCalculationDetails } from '@/types';
import { calculateConfidenceDetails } from '@/lib/utils/confidence';

type AnswerWithQuestion = Answer & { question: Question };
type SessionWithAnswers = Session & { answers: AnswerWithQuestion[] };

/**
 * Generate a data requirements profile from session answers
 */
export function generateProfile(session: SessionWithAnswers): ProfileData {
  const answers = session.answers;

  // Extract focus stages from Q-A2 answer
  const focusStages = extractFocusStages(answers);

  // Extract data types from answers
  const dataTypes = extractDataTypes(answers);

  // Extract granularity from Q-C2 answer
  const granularity = extractGranularity(answers);

  // Calculate compliance level
  const complianceLevel = calculateComplianceLevel(answers);

  // Extract budget level from Q-H1 answer
  const budgetLevel = extractBudgetLevel(answers);

  // Calculate confidence score
  const confidenceDetails = calculateConfidenceDetails(answers, answers.map(a => a.question));

  return {
    focusStages,
    dataTypes,
    granularity,
    complianceLevel,
    budgetLevel,
    confidenceScore: confidenceDetails.score,
  };
}

/**
 * Extract focus stages from session stages or Q-A2 answer
 */
function extractFocusStages(answers: AnswerWithQuestion[]): string[] {
  const stageAnswer = answers.find(a => a.question.code === 'Q-A2');

  if (!stageAnswer || stageAnswer.isSkipped) {
    return [];
  }

  // Map internal values to display names
  const stageLabels: Record<string, string> = {
    'rnd': '研发',
    'clinical': '临床试验',
    'market_access': '市场准入/定价',
    'commercial': '商业化/销售',
    'competition': '竞争分析',
  };

  return stageAnswer.selectedOptions
    .map(opt => stageLabels[opt] || opt)
    .filter(Boolean);
}

/**
 * Extract data types from various category answers
 */
function extractDataTypes(answers: AnswerWithQuestion[]): string[] {
  const dataTypes = new Set<string>();

  // Map of question codes to extract data types from
  const dataTypeQuestions = ['Q-B1', 'Q-C1', 'Q-D1', 'Q-E1', 'Q-F1'];

  // Data type label mapping
  const dataTypeLabels: Record<string, string> = {
    // R&D
    'target': '靶点/机理数据',
    'compound': '化合物/专利数据',
    'preclinical': '临床前数据',
    'literature': '文献/学术数据',
    // Clinical
    'rwd': 'RWD',
    'ae': 'AE',
    'patient': '患者数据',
    'hospital': '医院数据',
    // Market Access
    'medical_insurance': '医保目录',
    'pricing': '定价数据',
    'bidding': '招采/集采',
    'reimbursement': '报销政策',
    // Commercial
    'sales': '销售数据',
    'prescription': '处方数据',
    'physician': '医生数据',
    'hospital_terminal': '医院终端',
    'retail': '零售终端',
    // Competition
    'pipeline': '竞品管线',
    'market_share': '市场份额',
    'pricing_intelligence': '价格情报',
    'clinical_trials': '临床动态',
  };

  for (const answer of answers) {
    if (dataTypeQuestions.includes(answer.question.code)) {
      if (!answer.isSkipped && answer.selectedOptions.length > 0) {
        for (const opt of answer.selectedOptions) {
          if (opt !== 'unclear' && dataTypeLabels[opt]) {
            dataTypes.add(dataTypeLabels[opt]);
          }
        }
      }
    }
  }

  return Array.from(dataTypes);
}

/**
 * Extract granularity from Q-C2 answer
 */
function extractGranularity(answers: AnswerWithQuestion[]): string | null {
  const granularityAnswer = answers.find(a => a.question.code === 'Q-C2');

  if (!granularityAnswer || granularityAnswer.isSkipped || granularityAnswer.selectedOptions.length === 0) {
    return null;
  }

  const granularityLabels: Record<string, string> = {
    'patient_level': '患者级别',
    'hospital_level': '医院级别',
    'regional': '区域/省市级别',
    'national': '全国汇总级别',
  };

  const selected = granularityAnswer.selectedOptions[0];
  return granularityLabels[selected] || null;
}

/**
 * Calculate compliance level based on sensitive data requests
 * HIGH when user indicates need for patient or physician data
 */
export function calculateComplianceLevel(answers: AnswerWithQuestion[]): 'LOW' | 'MEDIUM' | 'HIGH' {
  // Check for sensitive data indicators
  const sensitiveOptions = ['patient', 'patient_level', 'physician', 'prescription'];

  for (const answer of answers) {
    if (!answer.isSkipped) {
      for (const opt of answer.selectedOptions) {
        if (sensitiveOptions.includes(opt)) {
          return 'HIGH';
        }
      }
    }
  }

  // Check for medium sensitivity indicators
  const mediumOptions = ['hospital', 'hospital_level', 'hospital_terminal', 'ae'];

  for (const answer of answers) {
    if (!answer.isSkipped) {
      for (const opt of answer.selectedOptions) {
        if (mediumOptions.includes(opt)) {
          return 'MEDIUM';
        }
      }
    }
  }

  return 'LOW';
}

/**
 * Extract budget level from Q-H1 answer
 */
function extractBudgetLevel(answers: AnswerWithQuestion[]): 'PILOT' | 'PROJECT' | 'SYSTEM' | 'UNDECIDED' {
  const budgetAnswer = answers.find(a => a.question.code === 'Q-H1');

  if (!budgetAnswer || budgetAnswer.isSkipped || budgetAnswer.selectedOptions.length === 0) {
    return 'UNDECIDED';
  }

  const budgetMapping: Record<string, 'PILOT' | 'PROJECT' | 'SYSTEM' | 'UNDECIDED'> = {
    'pilot': 'PILOT',
    'project': 'PROJECT',
    'system': 'SYSTEM',
    'undecided': 'UNDECIDED',
    'unclear': 'UNDECIDED',
  };

  const selected = budgetAnswer.selectedOptions[0];
  return budgetMapping[selected] || 'UNDECIDED';
}

/**
 * Get company type display name
 */
export function getCompanyTypeLabel(companyType: string | null): string {
  if (!companyType) return '未知';

  const labels: Record<string, string> = {
    'innovative_drug': '创新药企业',
    'generic_drug': '仿制药企业',
    'medical_device': '医疗器械企业',
    'cro': 'CRO',
    'payer': '商保/支付方',
    'other': '其他',
  };

  return labels[companyType] || companyType;
}

/**
 * Get profile calculation details for debugging
 */
export function getProfileCalculationDetails(
  session: SessionWithAnswers,
  applicableQuestions: Question[]
): ProfileCalculationDetails {
  const answers = session.answers;
  const confidenceDetails = calculateConfidenceDetails(answers, applicableQuestions);

  const skippedQuestions = answers
    .filter(a => a.isSkipped || a.selectedOptions.some(opt => opt === 'unclear'))
    .map(a => a.question.code);

  const sensitiveOptions = ['patient', 'patient_level', 'physician', 'prescription'];
  const sensitiveDataRequested = answers.some(a =>
    !a.isSkipped && a.selectedOptions.some(opt => sensitiveOptions.includes(opt))
  );

  return {
    totalWeight: confidenceDetails.totalWeight,
    earnedWeight: confidenceDetails.earnedWeight,
    skippedQuestions,
    sensitiveDataRequested,
  };
}
