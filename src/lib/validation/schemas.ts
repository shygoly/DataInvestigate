// src/lib/validation/schemas.ts
import { z } from 'zod';

// ============================================
// Answer Submission Schema
// ============================================

export const answerInputSchema = z.object({
  questionId: z.string().uuid('Invalid question ID format'),
  selectedOptions: z.array(z.string()).default([]),
  isSkipped: z.boolean().default(false),
}).refine(
  (data) => data.isSkipped || data.selectedOptions.length > 0,
  {
    message: 'Must select at least one option or mark as skipped',
    path: ['selectedOptions'],
  }
);

export type AnswerInputSchema = z.infer<typeof answerInputSchema>;

// ============================================
// Contact Request Schema
// ============================================

export const contactRequestSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  email: z.string().email('Invalid email format'),
  phone: z.string().optional(),
  company: z.string().optional(),
  message: z.string().max(1000, 'Message too long').optional(),
});

export type ContactRequestSchema = z.infer<typeof contactRequestSchema>;

// ============================================
// Admin Login Schema
// ============================================

export const adminLoginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export type AdminLoginSchema = z.infer<typeof adminLoginSchema>;

// ============================================
// Question Update Schema (Admin)
// ============================================

export const questionOptionSchema = z.object({
  value: z.string().min(1, 'Option value required'),
  label: z.string().min(1, 'Option label required'),
});

export const triggerRuleItemSchema = z.object({
  field: z.enum(['company_type', 'stage', 'answer']),
  operator: z.enum(['in', 'not_in', 'equals', 'contains']),
  value: z.union([z.string(), z.array(z.string())]),
  questionRef: z.string().optional(),
});

export const triggerConditionSchema = z.object({
  type: z.enum(['AND', 'OR']),
  rules: z.array(triggerRuleItemSchema),
});

export const questionUpdateSchema = z.object({
  id: z.string().uuid('Invalid question ID'),
  text: z.string().min(1).max(500).optional(),
  options: z.array(questionOptionSchema).min(2).max(10).optional(),
  weight: z.number().int().min(1).max(10).optional(),
  triggerRules: z.array(z.object({
    conditions: triggerConditionSchema,
    priority: z.number().int().default(0),
  })).optional(),
});

export type QuestionUpdateSchema = z.infer<typeof questionUpdateSchema>;

// ============================================
// Session ID Validation
// ============================================

export const sessionIdSchema = z.string().uuid('Invalid session ID format');

// ============================================
// Contact Status Update Schema
// ============================================

export const contactStatusUpdateSchema = z.object({
  status: z.enum(['PENDING', 'CONTACTED', 'CONVERTED', 'CLOSED']),
});

export type ContactStatusUpdateSchema = z.infer<typeof contactStatusUpdateSchema>;

// ============================================
// Pagination Schema
// ============================================

export const paginationSchema = z.object({
  limit: z.coerce.number().int().positive().max(100).default(50),
  offset: z.coerce.number().int().nonnegative().default(0),
});

export type PaginationSchema = z.infer<typeof paginationSchema>;
