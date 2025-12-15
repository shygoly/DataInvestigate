// src/app/api/admin/questions/[questionId]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { requireAdminAuth } from '@/lib/auth/admin';
import { handleApiError, NotFoundError, BadRequestError } from '@/lib/utils/apiError';
import { z } from 'zod';

const questionIdSchema = z.string().uuid('Invalid question ID format');

const updateQuestionSchema = z.object({
  code: z.string().min(1).optional(),
  category: z.enum([
    'A_ENTERPRISE',
    'B_RND',
    'C_CLINICAL',
    'D_MARKET_ACCESS',
    'E_COMMERCIAL',
    'F_COMPETITION',
    'G_GOVERNANCE',
    'H_BUDGET',
  ]).optional(),
  text: z.string().min(1).optional(),
  type: z.enum(['SINGLE_CHOICE', 'MULTI_CHOICE']).optional(),
  options: z.array(
    z.object({
      value: z.string().min(1),
      label: z.string().min(1),
    })
  ).min(2).optional(),
  weight: z.number().int().min(1).max(10).optional(),
  sensitivityLevel: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  isRequired: z.boolean().optional(),
  orderIndex: z.number().int().optional(),
});

interface RouteParams {
  params: Promise<{ questionId: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdminAuth();

    const { questionId } = await params;
    const validatedId = questionIdSchema.parse(questionId);

    const question = await prisma.question.findUnique({
      where: { id: validatedId },
      include: {
        triggerRules: true,
        _count: {
          select: { answers: true },
        },
      },
    });

    if (!question) {
      throw NotFoundError('Question');
    }

    return NextResponse.json({
      question: {
        id: question.id,
        code: question.code,
        category: question.category,
        text: question.text,
        type: question.type,
        options: question.options,
        weight: question.weight,
        sensitivityLevel: question.sensitivityLevel,
        isRequired: question.isRequired,
        orderIndex: question.orderIndex,
        answersCount: question._count.answers,
        triggerRules: question.triggerRules.map((rule) => ({
          id: rule.id,
          conditions: rule.conditions,
          priority: rule.priority,
        })),
        createdAt: question.createdAt.toISOString(),
        updatedAt: question.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdminAuth();

    const { questionId } = await params;
    const validatedId = questionIdSchema.parse(questionId);

    const body = await request.json();
    const parseResult = updateQuestionSchema.safeParse(body);
    if (!parseResult.success) {
      throw BadRequestError('Invalid input', {
        errors: parseResult.error.flatten().fieldErrors,
      });
    }

    const question = await prisma.question.findUnique({
      where: { id: validatedId },
    });

    if (!question) {
      throw NotFoundError('Question');
    }

    // Check if new code conflicts with existing question
    if (parseResult.data.code && parseResult.data.code !== question.code) {
      const existing = await prisma.question.findUnique({
        where: { code: parseResult.data.code },
      });
      if (existing) {
        throw BadRequestError('Question code already exists');
      }
    }

    const updated = await prisma.question.update({
      where: { id: validatedId },
      data: parseResult.data,
    });

    return NextResponse.json({
      question: {
        id: updated.id,
        code: updated.code,
        category: updated.category,
        text: updated.text,
        type: updated.type,
        options: updated.options,
        weight: updated.weight,
        sensitivityLevel: updated.sensitivityLevel,
        isRequired: updated.isRequired,
        orderIndex: updated.orderIndex,
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdminAuth();

    const { questionId } = await params;
    const validatedId = questionIdSchema.parse(questionId);

    const question = await prisma.question.findUnique({
      where: { id: validatedId },
      include: {
        _count: {
          select: { answers: true },
        },
      },
    });

    if (!question) {
      throw NotFoundError('Question');
    }

    // Warn if question has answers
    if (question._count.answers > 0) {
      throw BadRequestError(
        `Cannot delete question with ${question._count.answers} existing answers. Please delete related sessions first.`
      );
    }

    await prisma.question.delete({
      where: { id: validatedId },
    });

    return NextResponse.json({
      success: true,
      message: 'Question deleted successfully',
    });
  } catch (error) {
    return handleApiError(error);
  }
}
