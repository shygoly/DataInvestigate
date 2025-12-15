// src/app/api/admin/sessions/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { requireAdminAuth } from '@/lib/auth/admin';
import { handleApiError } from '@/lib/utils/apiError';
import { paginationSchema } from '@/lib/validation/schemas';
import { z } from 'zod';

const querySchema = paginationSchema.extend({
  status: z.enum(['IN_PROGRESS', 'COMPLETED', 'ABANDONED']).optional(),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdminAuth();

    const { searchParams } = new URL(request.url);
    const query = querySchema.parse({
      limit: searchParams.get('limit') || 50,
      offset: searchParams.get('offset') || 0,
      status: searchParams.get('status') || undefined,
    });

    const where = query.status ? { status: query.status } : {};

    const [sessions, total] = await Promise.all([
      prisma.session.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: query.offset,
        take: query.limit,
        include: {
          _count: {
            select: { answers: true },
          },
          profile: {
            select: { id: true },
          },
        },
      }),
      prisma.session.count({ where }),
    ]);

    return NextResponse.json({
      sessions: sessions.map((session) => ({
        id: session.id,
        status: session.status,
        companyType: session.companyType,
        stages: session.stages,
        answersCount: session._count.answers,
        hasProfile: !!session.profile,
        createdAt: session.createdAt.toISOString(),
        updatedAt: session.updatedAt.toISOString(),
        completedAt: session.completedAt?.toISOString() || null,
      })),
      total,
      hasMore: query.offset + sessions.length < total,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
