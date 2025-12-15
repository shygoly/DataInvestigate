// src/app/api/admin/sessions/[sessionId]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { requireAdminAuth } from '@/lib/auth/admin';
import { handleApiError, NotFoundError, BadRequestError } from '@/lib/utils/apiError';
import { sessionIdSchema } from '@/lib/validation/schemas';
import { z } from 'zod';

const updateSchema = z.object({
  status: z.enum(['IN_PROGRESS', 'COMPLETED', 'ABANDONED']).optional(),
});

interface RouteParams {
  params: Promise<{ sessionId: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdminAuth();

    const { sessionId } = await params;
    const validatedId = sessionIdSchema.parse(sessionId);

    const session = await prisma.session.findUnique({
      where: { id: validatedId },
      include: {
        answers: {
          include: {
            question: {
              select: {
                code: true,
                text: true,
                category: true,
                options: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        profile: true,
      },
    });

    if (!session) {
      throw NotFoundError('Session');
    }

    return NextResponse.json({
      session: {
        id: session.id,
        status: session.status,
        companyType: session.companyType,
        stages: session.stages,
        createdAt: session.createdAt.toISOString(),
        updatedAt: session.updatedAt.toISOString(),
        completedAt: session.completedAt?.toISOString() || null,
        expiresAt: session.expiresAt.toISOString(),
      },
      answers: session.answers.map((answer) => ({
        id: answer.id,
        questionCode: answer.question.code,
        questionText: answer.question.text,
        questionCategory: answer.question.category,
        questionOptions: answer.question.options,
        selectedOptions: answer.selectedOptions,
        isSkipped: answer.isSkipped,
        createdAt: answer.createdAt.toISOString(),
      })),
      profile: session.profile
        ? {
            id: session.profile.id,
            focusStages: session.profile.focusStages,
            dataTypes: session.profile.dataTypes,
            granularity: session.profile.granularity,
            complianceLevel: session.profile.complianceLevel,
            budgetLevel: session.profile.budgetLevel,
            confidenceScore: session.profile.confidenceScore,
            createdAt: session.profile.createdAt.toISOString(),
          }
        : null,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdminAuth();

    const { sessionId } = await params;
    const validatedId = sessionIdSchema.parse(sessionId);

    const body = await request.json();
    const parseResult = updateSchema.safeParse(body);
    if (!parseResult.success) {
      throw BadRequestError('Invalid input', {
        errors: parseResult.error.flatten().fieldErrors,
      });
    }

    const session = await prisma.session.findUnique({
      where: { id: validatedId },
    });

    if (!session) {
      throw NotFoundError('Session');
    }

    const updateData: Record<string, unknown> = {};
    if (parseResult.data.status) {
      updateData.status = parseResult.data.status;
      if (parseResult.data.status === 'COMPLETED' && !session.completedAt) {
        updateData.completedAt = new Date();
      }
    }

    const updated = await prisma.session.update({
      where: { id: validatedId },
      data: updateData,
    });

    return NextResponse.json({
      session: {
        id: updated.id,
        status: updated.status,
        companyType: updated.companyType,
        stages: updated.stages,
        updatedAt: updated.updatedAt.toISOString(),
        completedAt: updated.completedAt?.toISOString() || null,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdminAuth();

    const { sessionId } = await params;
    const validatedId = sessionIdSchema.parse(sessionId);

    const session = await prisma.session.findUnique({
      where: { id: validatedId },
    });

    if (!session) {
      throw NotFoundError('Session');
    }

    await prisma.session.delete({
      where: { id: validatedId },
    });

    return NextResponse.json({
      success: true,
      message: 'Session deleted successfully',
    });
  } catch (error) {
    return handleApiError(error);
  }
}
