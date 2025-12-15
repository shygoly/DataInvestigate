// src/app/api/sessions/route.ts
import { NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { handleApiError } from '@/lib/utils/apiError';

/**
 * POST /api/sessions - Create new questionnaire session
 */
export async function POST() {
  try {
    // Calculate expiration date (30 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const session = await prisma.session.create({
      data: {
        expiresAt,
        status: 'IN_PROGRESS',
        stages: [],
      },
    });

    return NextResponse.json(
      {
        id: session.id,
        status: session.status,
        companyType: session.companyType,
        stages: session.stages,
        createdAt: session.createdAt,
        completedAt: session.completedAt,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * GET /api/sessions - List sessions (admin only, not implemented for MVP)
 */
export async function GET() {
  return NextResponse.json(
    { error: 'NotImplemented', message: 'Session listing not available' },
    { status: 501 }
  );
}
