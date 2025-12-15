// src/app/api/sessions/[sessionId]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { handleApiError, NotFoundError } from '@/lib/utils/apiError';
import { sessionIdSchema } from '@/lib/validation/schemas';

interface RouteContext {
  params: Promise<{ sessionId: string }>;
}

/**
 * GET /api/sessions/:sessionId - Get session details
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

    // Check if expired
    if (session.expiresAt < new Date()) {
      return NextResponse.json(
        { error: 'SessionExpired', message: 'Session has expired' },
        { status: 410 }
      );
    }

    return NextResponse.json({
      id: session.id,
      status: session.status,
      companyType: session.companyType,
      stages: session.stages,
      createdAt: session.createdAt,
      completedAt: session.completedAt,
      answersCount: session.answers.length,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * PATCH /api/sessions/:sessionId - Update session (company type, stages, status)
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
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

    const body = await request.json();

    const session = await prisma.session.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw NotFoundError('Session');
    }

    // Build update data
    const updateData: {
      companyType?: string;
      stages?: string[];
      status?: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
      completedAt?: Date | null;
    } = {};

    if (body.companyType !== undefined) {
      updateData.companyType = body.companyType;
    }

    if (body.stages !== undefined) {
      updateData.stages = body.stages;
    }

    if (body.status !== undefined) {
      updateData.status = body.status;
      if (body.status === 'COMPLETED') {
        updateData.completedAt = new Date();
      }
    }

    const updatedSession = await prisma.session.update({
      where: { id: sessionId },
      data: updateData,
    });

    return NextResponse.json({
      id: updatedSession.id,
      status: updatedSession.status,
      companyType: updatedSession.companyType,
      stages: updatedSession.stages,
      createdAt: updatedSession.createdAt,
      completedAt: updatedSession.completedAt,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
