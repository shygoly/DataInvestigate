// prisma/seed.ts
import { PrismaClient, QuestionCategory, QuestionType, SensitivityLevel } from '@prisma/client';

const prisma = new PrismaClient();

interface QuestionSeed {
  code: string;
  category: QuestionCategory;
  text: string;
  type: QuestionType;
  options: Array<{ value: string; label: string }>;
  weight: number;
  sensitivityLevel: SensitivityLevel;
  isRequired: boolean;
  orderIndex: number;
  triggerRules?: Array<{
    conditions: {
      type: 'AND' | 'OR';
      rules: Array<{
        field: 'company_type' | 'stage' | 'answer';
        operator: 'in' | 'not_in' | 'equals' | 'contains';
        value: string | string[];
        questionRef?: string;
      }>;
    };
    priority: number;
  }>;
}

const questions: QuestionSeed[] = [
  // ============================================
  // Category A: 企业背景 (Enterprise Background)
  // ============================================
  {
    code: 'Q-A1',
    category: 'A_ENTERPRISE',
    text: '贵公司主要属于哪种类型？',
    type: 'SINGLE_CHOICE',
    options: [
      { value: 'innovative_drug', label: '创新药' },
      { value: 'generic_drug', label: '仿制药' },
      { value: 'medical_device', label: '医疗器械' },
      { value: 'cro', label: 'CRO' },
      { value: 'payer', label: '商保/支付方' },
      { value: 'other', label: '其他' },
    ],
    weight: 10,
    sensitivityLevel: 'LOW',
    isRequired: true,
    orderIndex: 1,
    // No trigger rules - always shown first
  },
  {
    code: 'Q-A2',
    category: 'A_ENTERPRISE',
    text: '贵公司目前的数据工作重点阶段是？（可多选）',
    type: 'MULTI_CHOICE',
    options: [
      { value: 'rnd', label: '研发' },
      { value: 'clinical', label: '临床试验' },
      { value: 'market_access', label: '市场准入/定价' },
      { value: 'commercial', label: '商业化/销售' },
      { value: 'competition', label: '竞争分析' },
    ],
    weight: 10,
    sensitivityLevel: 'LOW',
    isRequired: true,
    orderIndex: 2,
    // No trigger rules - always shown second
  },

  // ============================================
  // Category B: 研发 (R&D)
  // ============================================
  {
    code: 'Q-B1',
    category: 'B_RND',
    text: '在研发阶段，您主要需要哪类数据支持？',
    type: 'MULTI_CHOICE',
    options: [
      { value: 'target', label: '靶点/机理数据' },
      { value: 'compound', label: '化合物/专利数据' },
      { value: 'preclinical', label: '临床前数据' },
      { value: 'literature', label: '文献/学术数据' },
      { value: 'unclear', label: '不清楚' },
    ],
    weight: 7,
    sensitivityLevel: 'LOW',
    isRequired: false,
    orderIndex: 1,
    triggerRules: [
      {
        conditions: {
          type: 'AND',
          rules: [
            { field: 'stage', operator: 'contains', value: 'rnd' },
          ],
        },
        priority: 10,
      },
    ],
  },

  // ============================================
  // Category C: 临床 (Clinical)
  // ============================================
  {
    code: 'Q-C1',
    category: 'C_CLINICAL',
    text: '在临床试验阶段，您需要哪些类型的数据？',
    type: 'MULTI_CHOICE',
    options: [
      { value: 'rwd', label: '真实世界数据(RWD)' },
      { value: 'ae', label: '不良反应(AE)数据' },
      { value: 'patient', label: '患者数据' },
      { value: 'hospital', label: '医院数据' },
      { value: 'unclear', label: '不清楚' },
    ],
    weight: 8,
    sensitivityLevel: 'MEDIUM',
    isRequired: false,
    orderIndex: 1,
    triggerRules: [
      {
        conditions: {
          type: 'AND',
          rules: [
            { field: 'stage', operator: 'contains', value: 'clinical' },
          ],
        },
        priority: 10,
      },
    ],
  },
  {
    code: 'Q-C2',
    category: 'C_CLINICAL',
    text: '您对数据的颗粒度有什么要求？',
    type: 'SINGLE_CHOICE',
    options: [
      { value: 'patient_level', label: '患者级别(脱敏)' },
      { value: 'hospital_level', label: '医院级别' },
      { value: 'regional', label: '区域/省市级别' },
      { value: 'national', label: '全国汇总级别' },
      { value: 'unclear', label: '不清楚' },
    ],
    weight: 7,
    sensitivityLevel: 'HIGH',
    isRequired: false,
    orderIndex: 2,
    triggerRules: [
      {
        conditions: {
          type: 'AND',
          rules: [
            { field: 'stage', operator: 'contains', value: 'clinical' },
          ],
        },
        priority: 9,
      },
    ],
  },

  // ============================================
  // Category D: 市场准入 (Market Access)
  // ============================================
  {
    code: 'Q-D1',
    category: 'D_MARKET_ACCESS',
    text: '在市场准入/定价阶段，您主要关注哪些数据？',
    type: 'MULTI_CHOICE',
    options: [
      { value: 'medical_insurance', label: '医保目录/支付数据' },
      { value: 'pricing', label: '药品定价数据' },
      { value: 'bidding', label: '招采/集采数据' },
      { value: 'reimbursement', label: '报销政策数据' },
      { value: 'unclear', label: '不清楚' },
    ],
    weight: 7,
    sensitivityLevel: 'LOW',
    isRequired: false,
    orderIndex: 1,
    triggerRules: [
      {
        conditions: {
          type: 'AND',
          rules: [
            { field: 'stage', operator: 'contains', value: 'market_access' },
          ],
        },
        priority: 10,
      },
    ],
  },

  // ============================================
  // Category E: 商业化 (Commercial)
  // ============================================
  {
    code: 'Q-E1',
    category: 'E_COMMERCIAL',
    text: '在商业化/销售阶段，您需要哪些数据支持？',
    type: 'MULTI_CHOICE',
    options: [
      { value: 'sales', label: '销售/市场份额数据' },
      { value: 'prescription', label: '处方数据' },
      { value: 'physician', label: '医生数据' },
      { value: 'hospital_terminal', label: '医院终端数据' },
      { value: 'retail', label: '零售终端数据' },
      { value: 'unclear', label: '不清楚' },
    ],
    weight: 7,
    sensitivityLevel: 'MEDIUM',
    isRequired: false,
    orderIndex: 1,
    triggerRules: [
      {
        conditions: {
          type: 'AND',
          rules: [
            { field: 'stage', operator: 'contains', value: 'commercial' },
          ],
        },
        priority: 10,
      },
    ],
  },
  {
    code: 'Q-E2',
    category: 'E_COMMERCIAL',
    text: '您对销售数据的更新频率有什么要求？',
    type: 'SINGLE_CHOICE',
    options: [
      { value: 'realtime', label: '实时/日更新' },
      { value: 'weekly', label: '周更新' },
      { value: 'monthly', label: '月更新' },
      { value: 'quarterly', label: '季度更新' },
      { value: 'unclear', label: '不清楚' },
    ],
    weight: 5,
    sensitivityLevel: 'LOW',
    isRequired: false,
    orderIndex: 2,
    triggerRules: [
      {
        conditions: {
          type: 'AND',
          rules: [
            { field: 'stage', operator: 'contains', value: 'commercial' },
          ],
        },
        priority: 9,
      },
    ],
  },

  // ============================================
  // Category F: 竞争分析 (Competition Analysis)
  // ============================================
  {
    code: 'Q-F1',
    category: 'F_COMPETITION',
    text: '您需要哪些竞争情报数据？',
    type: 'MULTI_CHOICE',
    options: [
      { value: 'pipeline', label: '竞品管线数据' },
      { value: 'market_share', label: '市场份额数据' },
      { value: 'pricing_intelligence', label: '价格情报' },
      { value: 'clinical_trials', label: '临床试验动态' },
      { value: 'unclear', label: '不清楚' },
    ],
    weight: 6,
    sensitivityLevel: 'LOW',
    isRequired: false,
    orderIndex: 1,
    triggerRules: [
      {
        conditions: {
          type: 'AND',
          rules: [
            { field: 'stage', operator: 'contains', value: 'competition' },
          ],
        },
        priority: 10,
      },
    ],
  },

  // ============================================
  // Category G: 数据治理 (Data Governance)
  // ============================================
  {
    code: 'Q-G1',
    category: 'G_GOVERNANCE',
    text: '贵公司目前的数据分析能力如何？',
    type: 'SINGLE_CHOICE',
    options: [
      { value: 'none', label: '尚无专门团队' },
      { value: 'basic', label: '有基础分析能力' },
      { value: 'intermediate', label: '有较强分析能力' },
      { value: 'advanced', label: '有专业数据团队' },
      { value: 'unclear', label: '不清楚' },
    ],
    weight: 6,
    sensitivityLevel: 'LOW',
    isRequired: false,
    orderIndex: 1,
    // Always shown
  },
  {
    code: 'Q-G2',
    category: 'G_GOVERNANCE',
    text: '您对数据合规性有什么要求？',
    type: 'MULTI_CHOICE',
    options: [
      { value: 'anonymization', label: '数据脱敏' },
      { value: 'authorization', label: '数据授权' },
      { value: 'audit', label: '可审计追溯' },
      { value: 'security', label: '数据安全存储' },
      { value: 'unclear', label: '不清楚' },
    ],
    weight: 7,
    sensitivityLevel: 'LOW',
    isRequired: false,
    orderIndex: 2,
    // Always shown
  },

  // ============================================
  // Category H: 预算 (Budget)
  // ============================================
  {
    code: 'Q-H1',
    category: 'H_BUDGET',
    text: '贵公司今年在外部数据采购方面的预算大概是？',
    type: 'SINGLE_CHOICE',
    options: [
      { value: 'pilot', label: '试点项目 (<10万)' },
      { value: 'project', label: '项目级 (10-50万)' },
      { value: 'system', label: '系统级 (50万+)' },
      { value: 'undecided', label: '尚未确定' },
      { value: 'unclear', label: '不方便透露' },
    ],
    weight: 8,
    sensitivityLevel: 'MEDIUM',
    isRequired: false,
    orderIndex: 1,
    // Always shown last
  },
  {
    code: 'Q-H2',
    category: 'H_BUDGET',
    text: '您希望以什么方式获取数据？',
    type: 'SINGLE_CHOICE',
    options: [
      { value: 'subscription', label: '订阅服务' },
      { value: 'one_time', label: '一次性购买' },
      { value: 'project_based', label: '项目制合作' },
      { value: 'unclear', label: '尚未确定' },
    ],
    weight: 5,
    sensitivityLevel: 'LOW',
    isRequired: false,
    orderIndex: 2,
    // Always shown last
  },
];

async function main() {
  console.log('Seeding question bank...');

  for (const q of questions) {
    const { triggerRules, ...questionData } = q;

    // Create or update question
    const question = await prisma.question.upsert({
      where: { code: q.code },
      update: {
        ...questionData,
        options: questionData.options,
      },
      create: {
        ...questionData,
        options: questionData.options,
      },
    });

    console.log(`Created/updated question: ${question.code}`);

    // Delete existing trigger rules and recreate
    await prisma.triggerRule.deleteMany({
      where: { questionId: question.id },
    });

    // Create trigger rules if defined
    if (triggerRules && triggerRules.length > 0) {
      for (const rule of triggerRules) {
        await prisma.triggerRule.create({
          data: {
            questionId: question.id,
            conditions: rule.conditions,
            priority: rule.priority,
          },
        });
        console.log(`  - Created trigger rule with priority ${rule.priority}`);
      }
    }
  }

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
