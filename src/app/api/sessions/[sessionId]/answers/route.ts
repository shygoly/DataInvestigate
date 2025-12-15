// src/app/api/sessions/[sessionId]/answers/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { handleApiError, NotFoundError, BadRequestError } from '@/lib/utils/apiError';
import { sessionIdSchema, answerInputSchema } from '@/lib/validation/schemas';
import { selectNextQuestion } from '@/lib/engine/questionSelector';
import { calculateProgress } from '@/lib/engine/progressCalculator';
import { buildContextFromAnswers } from '@/lib/engine/triggerEvaluator';
import { QuestionOption } from '@/types';

interface RouteContext {
  params: Promise<{ sessionId: string }>;
}

/**
 * POST /api/sessions/:sessionId/answers - Submit answer
 */
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const { sessionId } = await context.params;

    // Validate session ID
    const sessionValidation = sessionIdSchema.safeParse(sessionId);
    if (!sessionValidation.success) {
      return NextResponse.json(
        { error: 'BadRequest', message: 'Invalid session ID format' },
        { status: 400 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const answerValidation = answerInputSchema.safeParse(body);

    if (!answerValidation.success) {
      return NextResponse.json(
        {
          error: 'BadRequest',
          message: 'Invalid answer data',
          details: answerValidation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { questionId, selectedOptions, isSkipped } = answerValidation.data;

    // Fetch session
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

    // Check if session is still active
    if (session.status === 'COMPLETED') {
      throw BadRequestError('Session is already completed');
    }

    if (session.expiresAt < new Date()) {
      return NextResponse.json(
        { error: 'SessionExpired', message: 'Session has expired' },
        { status: 410 }
      );
    }

    // Fetch the question being answered
    const question = await prisma.question.findUnique({
      where: { id: questionId },
    });

    if (!question) {
      throw NotFoundError('Question');
    }

    // Create or update answer (upsert to allow changing answers)
    const answer = await prisma.answer.upsert({
      where: {
        sessionId_questionId: {
          sessionId,
          questionId,
        },
      },
      update: {
        selectedOptions,
        isSkipped: isSkipped || false,
      },
      create: {
        sessionId,
        questionId,
        selectedOptions,
        isSkipped: isSkipped || false,
      },
      include: {
        question: true,
      },
    });

    // Update session companyType and stages if Q-A1 or Q-A2
    if (question.code === 'Q-A1' && selectedOptions.length > 0) {
      await prisma.session.update({
        where: { id: sessionId },
        data: { companyType: selectedOptions[0] },
      });
    }

    if (question.code === 'Q-A2') {
      await prisma.session.update({
        where: { id: sessionId },
        data: { stages: selectedOptions },
      });
    }

    // Reload session to get updated context
    const updatedSession = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        answers: {
          include: {
            question: true,
          },
        },
      },
    });

    if (!updatedSession) {
      throw NotFoundError('Session');
    }

    // Get all questions with trigger rules
    const allQuestions = await prisma.question.findMany({
      include: {
        triggerRules: true,
      },
      orderBy: [{ category: 'asc' }, { orderIndex: 'asc' }],
    });

    // Build context for next question selection
    const evalContext = buildContextFromAnswers(
      updatedSession.companyType,
      updatedSession.stages,
      updatedSession.answers.map(a => ({
        ...a,
        question: { code: a.question.code },
      }))
    );

    const answeredIds = new Set(updatedSession.answers.map(a => a.questionId));
    const nextQuestion = selectNextQuestion(allQuestions, evalContext, answeredIds);
    const progress = calculateProgress(allQuestions, evalContext, answeredIds, nextQuestion?.id);

    // Check if complete
    const isComplete = nextQuestion === null;

    if (isComplete) {
      await prisma.session.update({
        where: { id: sessionId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
        },
      });
    }

    return NextResponse.json({
      answer: {
        id: answer.id,
        questionId: answer.questionId,
        questionCode: answer.question.code,
        selectedOptions: answer.selectedOptions,
        isSkipped: answer.isSkipped,
        createdAt: answer.createdAt,
      },
      question: nextQuestion
        ? {
            id: nextQuestion.id,
            code: nextQuestion.code,
            category: nextQuestion.category,
            text: nextQuestion.text,
            type: nextQuestion.type,
            options: nextQuestion.options as unknown as QuestionOption[],
            weight: nextQuestion.weight,
            isRequired: nextQuestion.isRequired,
          }
        : null,
      progress: {
        answered: progress.answered,
        total: progress.total,
        percentage: isComplete ? 100 : progress.percentage,
      },
      isComplete,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * GET /api/sessions/:sessionId/answers - Get all answers for session
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { sessionId } = await context.params;

    const sessionValidation = sessionIdSchema.safeParse(sessionId);
    if (!sessionValidation.success) {
      return NextResponse.json(
        { error: 'BadRequest', message: 'Invalid session ID format' },
        { status: 400 }
      );
    }

    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        answers: {
          include: {
            question: true,
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    if (!session) {
      throw NotFoundError('Session');
    }

    return NextResponse.json(
      session.answers.map(a => ({
        id: a.id,
        questionId: a.questionId,
        questionCode: a.question.code,
        questionText: a.question.text,
        selectedOptions: a.selectedOptions,
        isSkipped: a.isSkipped,
        createdAt: a.createdAt,
      }))
    );
  } catch (error) {
    return handleApiError(error);
  }
}
