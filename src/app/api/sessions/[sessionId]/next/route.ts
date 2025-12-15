// src/app/api/sessions/[sessionId]/next/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { handleApiError, NotFoundError } from '@/lib/utils/apiError';
import { sessionIdSchema } from '@/lib/validation/schemas';
import { selectNextQuestion } from '@/lib/engine/questionSelector';
import { calculateProgress } from '@/lib/engine/progressCalculator';
import { buildContextFromAnswers } from '@/lib/engine/triggerEvaluator';
import { QuestionOption } from '@/types';

interface RouteContext {
  params: Promise<{ sessionId: string }>;
}

/**
 * GET /api/sessions/:sessionId/next - Get next question for session
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { sessionId } = await context.params;

    // Validate session ID format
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

    // Check if session is expired
    if (session.expiresAt < new Date()) {
      return NextResponse.json(
        { error: 'SessionExpired', message: 'Session has expired' },
        { status: 410 }
      );
    }

    // Check if already completed
    if (session.status === 'COMPLETED') {
      return NextResponse.json({
        question: null,
        progress: {
          answered: session.answers.length,
          total: session.answers.length,
          percentage: 100,
        },
        isComplete: true,
      });
    }

    // Get all questions with trigger rules
    const allQuestions = await prisma.question.findMany({
      include: {
        triggerRules: true,
      },
      orderBy: [{ category: 'asc' }, { orderIndex: 'asc' }],
    });

    // Build context for trigger evaluation
    const context_eval = buildContextFromAnswers(
      session.companyType,
      session.stages,
      session.answers.map(a => ({
        ...a,
        question: { code: a.question.code },
      }))
    );

    // Get answered question IDs
    const answeredIds = new Set(session.answers.map(a => a.questionId));

    // Select next question
    const nextQuestion = selectNextQuestion(allQuestions, context_eval, answeredIds);

    // Calculate progress
    const progress = calculateProgress(
      allQuestions,
      context_eval,
      answeredIds,
      nextQuestion?.id
    );

    if (!nextQuestion) {
      // No more questions - mark session as complete
      await prisma.session.update({
        where: { id: sessionId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
        },
      });

      return NextResponse.json({
        question: null,
        progress: {
          answered: progress.answered,
          total: progress.total,
          percentage: 100,
        },
        isComplete: true,
      });
    }

    return NextResponse.json({
      question: {
        id: nextQuestion.id,
        code: nextQuestion.code,
        category: nextQuestion.category,
        text: nextQuestion.text,
        type: nextQuestion.type,
        options: nextQuestion.options as unknown as QuestionOption[],
        weight: nextQuestion.weight,
        isRequired: nextQuestion.isRequired,
      },
      progress: {
        answered: progress.answered,
        total: progress.total,
        percentage: progress.percentage,
      },
      isComplete: false,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
