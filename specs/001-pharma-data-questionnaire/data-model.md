# Data Model: Pharma Data Requirements Intelligent Questionnaire

**Date**: 2025-12-14
**Feature**: 001-pharma-data-questionnaire

## Entity Relationship Diagram

```
┌─────────────────┐       ┌─────────────────┐
│    Question     │       │   TriggerRule   │
├─────────────────┤       ├─────────────────┤
│ id              │───┐   │ id              │
│ code            │   │   │ questionId      │───┐
│ category        │   │   │ conditions      │   │
│ text            │   │   │ priority        │   │
│ type            │   └───│                 │   │
│ options         │       └─────────────────┘   │
│ weight          │                             │
│ sensitivityLevel│                             │
│ isRequired      │                             │
│ orderIndex      │◄──────────────────────────────┘
└─────────────────┘
        │
        │ (referenced by)
        ▼
┌─────────────────┐       ┌─────────────────┐
│     Answer      │       │     Session     │
├─────────────────┤       ├─────────────────┤
│ id              │       │ id              │
│ sessionId       │───────│ createdAt       │
│ questionId      │───┐   │ updatedAt       │
│ selectedOptions │   │   │ completedAt     │
│ createdAt       │   │   │ companyType     │
└─────────────────┘   │   │ stages          │
                      │   │ status          │
                      │   └─────────────────┘
                      │           │
                      │           │ (has one)
                      │           ▼
                      │   ┌─────────────────┐
                      │   │     Profile     │
                      │   ├─────────────────┤
                      │   │ id              │
                      │   │ sessionId       │───┐
                      │   │ focusStages     │   │
                      │   │ dataTypes       │   │
                      │   │ granularity     │   │
                      │   │ complianceLevel │   │
                      │   │ budgetLevel     │   │
                      │   │ confidenceScore │   │
                      │   │ createdAt       │   │
                      │   └─────────────────┘   │
                      │           │             │
                      │           │ (has many)  │
                      │           ▼             │
                      │   ┌─────────────────┐   │
                      │   │ ContactRequest  │   │
                      │   ├─────────────────┤   │
                      │   │ id              │   │
                      │   │ profileId       │───┘
                      │   │ name            │
                      │   │ email           │
                      │   │ phone           │
                      │   │ company         │
                      │   │ status          │
                      │   │ createdAt       │
                      │   └─────────────────┘
                      │
                      └───────────────────────────┐
                                                  │
┌─────────────────┐                              │
│   AdminSession  │                              │
├─────────────────┤                              │
│ id              │                              │
│ token           │                              │
│ createdAt       │                              │
│ expiresAt       │                              │
└─────────────────┘
```

## Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================
// Question Bank
// ============================================

enum QuestionCategory {
  A_ENTERPRISE    // 企业背景
  B_RND           // 研发
  C_CLINICAL      // 临床
  D_MARKET_ACCESS // 市场准入
  E_COMMERCIAL    // 商业化
  F_COMPETITION   // 竞争分析
  G_GOVERNANCE    // 数据治理
  H_BUDGET        // 预算
}

enum QuestionType {
  SINGLE_CHOICE
  MULTI_CHOICE
}

enum SensitivityLevel {
  LOW
  MEDIUM
  HIGH
}

model Question {
  id               String            @id @default(uuid())
  code             String            @unique // e.g., "Q-A1", "Q-C2"
  category         QuestionCategory
  text             String            // Chinese question text
  type             QuestionType
  options          Json              // Array of { value: string, label: string }
  weight           Int               @default(5) // 1-10 scale for confidence calculation
  sensitivityLevel SensitivityLevel  @default(LOW)
  isRequired       Boolean           @default(false)
  orderIndex       Int               // Display order within category
  createdAt        DateTime          @default(now())
  updatedAt        DateTime          @updatedAt

  triggerRules TriggerRule[]
  answers      Answer[]

  @@index([category])
  @@index([code])
}

model TriggerRule {
  id         String   @id @default(uuid())
  questionId String
  question   Question @relation(fields: [questionId], references: [id], onDelete: Cascade)
  conditions Json     // TriggerCondition structure (see types)
  priority   Int      @default(0) // Higher = evaluated first
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@index([questionId])
}

// ============================================
// Session & Answers
// ============================================

enum SessionStatus {
  IN_PROGRESS
  COMPLETED
  ABANDONED
}

model Session {
  id          String        @id @default(uuid())
  companyType String?       // Selected company type (cached for quick access)
  stages      String[]      // Selected stages (cached for quick access)
  status      SessionStatus @default(IN_PROGRESS)
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt
  completedAt DateTime?
  expiresAt   DateTime      // 30 days from creation

  answers Answer[]
  profile Profile?

  @@index([status])
  @@index([expiresAt])
}

model Answer {
  id              String   @id @default(uuid())
  sessionId       String
  session         Session  @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  questionId      String
  question        Question @relation(fields: [questionId], references: [id])
  selectedOptions String[] // Array of selected option values
  isSkipped       Boolean  @default(false) // True if user selected "不清楚"
  createdAt       DateTime @default(now())

  @@unique([sessionId, questionId])
  @@index([sessionId])
}

// ============================================
// Profile & Contact
// ============================================

enum ComplianceLevel {
  LOW    // 低
  MEDIUM // 中
  HIGH   // 高
}

enum BudgetLevel {
  PILOT      // 试点 (<10万)
  PROJECT    // 项目级 (10-50万)
  SYSTEM     // 系统级 (50万+)
  UNDECIDED  // 不确定
}

model Profile {
  id              String          @id @default(uuid())
  sessionId       String          @unique
  session         Session         @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  focusStages     String[]        // e.g., ["临床", "市场准入"]
  dataTypes       String[]        // e.g., ["RWD", "AE", "招采"]
  granularity     String?         // e.g., "医院/患者级"
  complianceLevel ComplianceLevel @default(MEDIUM)
  budgetLevel     BudgetLevel     @default(UNDECIDED)
  confidenceScore Float           @default(0) // 0.0 - 1.0
  rawData         Json?           // Full calculation details for debugging
  createdAt       DateTime        @default(now())

  contactRequests ContactRequest[]

  @@index([sessionId])
}

enum ContactStatus {
  PENDING    // New request
  CONTACTED  // Sales has reached out
  CONVERTED  // Became customer
  CLOSED     // No follow-up needed
}

model ContactRequest {
  id        String        @id @default(uuid())
  profileId String
  profile   Profile       @relation(fields: [profileId], references: [id], onDelete: Cascade)
  name      String
  email     String
  phone     String?
  company   String?
  message   String?       // Optional additional message
  status    ContactStatus @default(PENDING)
  createdAt DateTime      @default(now())
  updatedAt DateTime      @updatedAt

  @@index([profileId])
  @@index([status])
}

// ============================================
// Admin
// ============================================

model AdminSession {
  id        String   @id @default(uuid())
  token     String   @unique
  createdAt DateTime @default(now())
  expiresAt DateTime // 24 hours from creation

  @@index([token])
  @@index([expiresAt])
}
```

## TypeScript Types

```typescript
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
  question: Question | null;
  progress: {
    answered: number;
    total: number;
    percentage: number;
  };
  isComplete: boolean;
}

export interface ProfileResponse {
  profile: ProfileData;
  sessionId: string;
}
```

## Validation Rules

### Question

| Field | Rule |
|-------|------|
| code | Unique, format: `Q-[A-H][1-9]` |
| text | Required, max 500 characters |
| options | Required array, 2-10 items |
| weight | Integer 1-10 |
| orderIndex | Unique within category |

### Session

| Field | Rule |
|-------|------|
| id | UUID v4 |
| expiresAt | Auto-set to createdAt + 30 days |
| companyType | Must be valid CompanyType enum |
| stages | Array of valid Stage enum values |

### Answer

| Field | Rule |
|-------|------|
| selectedOptions | At least 1 item unless isSkipped=true |
| sessionId + questionId | Unique combination (no duplicate answers) |

### Profile

| Field | Rule |
|-------|------|
| confidenceScore | Float 0.0 - 1.0 |
| sessionId | Unique (one profile per session) |

### ContactRequest

| Field | Rule |
|-------|------|
| email | Valid email format |
| phone | Optional, E.164 format if provided |
| name | Required, max 100 characters |

## State Transitions

### Session Status

```
┌───────────────┐
│  IN_PROGRESS  │ ─── (all required questions answered) ───▶ COMPLETED
└───────────────┘
        │
        │ (30 days elapsed OR explicit abandon)
        ▼
┌───────────────┐
│   ABANDONED   │
└───────────────┘
```

### ContactRequest Status

```
┌───────────┐
│  PENDING  │ ─── (sales contacts) ───▶ CONTACTED ───▶ CONVERTED
└───────────┘                               │
                                            │
                                            ▼
                                        CLOSED
```

## Indexes & Performance

### Required Indexes (defined in schema)

1. `Question.category` - Filter questions by category
2. `Question.code` - Lookup by question code
3. `Session.status` - Query active sessions
4. `Session.expiresAt` - Cleanup expired sessions
5. `Answer.sessionId` - Get all answers for session
6. `Profile.sessionId` - Lookup profile by session
7. `ContactRequest.status` - Admin dashboard queries
8. `AdminSession.token` - Token lookup
9. `AdminSession.expiresAt` - Cleanup expired admin sessions

### Recommended for Scale

```sql
-- Composite index for trigger rule evaluation
CREATE INDEX idx_answer_session_question ON "Answer" ("sessionId", "questionId");

-- Partial index for pending contacts
CREATE INDEX idx_contact_pending ON "ContactRequest" ("createdAt") WHERE status = 'PENDING';
```

## Seed Data Structure

The question bank will be seeded from the specification:

```typescript
// prisma/seed.ts - Question structure example

const questions = [
  {
    code: 'Q-A1',
    category: 'A_ENTERPRISE',
    text: '企业类型',
    type: 'SINGLE_CHOICE',
    options: [
      { value: 'innovative_drug', label: '创新药' },
      { value: 'generic_drug', label: '仿制药' },
      { value: 'medical_device', label: '医疗器械' },
      { value: 'cro', label: 'CRO' },
      { value: 'payer', label: '商保/支付方' },
      { value: 'other', label: '其他' }
    ],
    weight: 10,
    isRequired: true,
    orderIndex: 1
  },
  // ... 13 more questions from spec
];
```
