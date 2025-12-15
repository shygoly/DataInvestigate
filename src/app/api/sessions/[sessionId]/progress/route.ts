// src/app/api/sessions/[sessionId]/progress/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { handleApiError, NotFoundError } from '@/lib/utils/apiError';
import { sessionIdSchema } from '@/lib/validation/schemas';
import { calculateProgress, getCategoryProgress, estimateRemainingTime } from '@/lib/engine/progressCalculator';
import { buildContextFromAnswers } from '@/lib/engine/triggerEvaluator';

interface RouteContext {
  params: Promise<{ sessionId: string }>;
}

/**
 * GET /api/sessions/:sessionId/progress - Get session progress
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { sessionId } = await context.params;

    // Validate session ID
    const validationResult = sessionIdSchema.safeParse(sessionId);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'BadRequest', message: 'Invalid session ID format' },
        { status: 400 }
      );
    }

    // Fetch session with answers
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        answers: {
          include: {
            question: true,
          },
        },
      },
    });

    if (!session) {
      throw NotFoundError('Session');
    }

    // Get all questions with trigger rules
    const allQuestions = await prisma.question.findMany({
      include: {
        triggerRules: true,
      },
      orderBy: [{ category: 'asc' }, { orderIndex: 'asc' }],
    });

    // Build evaluation context
    const evalContext = buildContextFromAnswers(
      session.companyType,
      session.stages,
      session.answers.map(a => ({
        ...a,
        question: { code: a.question.code },
      }))
    );

    const answeredIds = new Set(session.answers.map(a => a.questionId));

    // Calculate progress
    const progress = calculateProgress(allQuestions, evalContext, answeredIds);
    const categoryProgress = getCategoryProgress(allQuestions, evalContext, answeredIds, progress.currentCategory || undefined);
    const remaining = progress.total - progress.answered;
    const estimatedTime = estimateRemainingTime(remaining);

    return NextResponse.json({
      answered: progress.answered,
      total: progress.total,
      percentage: progress.percentage,
      currentCategory: progress.currentCategory,
      remainingCategories: progress.remainingCategories,
      categoryProgress,
      estimatedTime,
      isComplete: session.status === 'COMPLETED',
    });
  } catch (error) {
    return handleApiError(error);
  }
}
