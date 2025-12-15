// src/app/api/admin/profiles/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { requireAdminAuth } from '@/lib/auth/admin';
import { handleApiError } from '@/lib/utils/apiError';
import { paginationSchema } from '@/lib/validation/schemas';

export async function GET(request: NextRequest) {
  try {
    await requireAdminAuth();

    const { searchParams } = new URL(request.url);
    const query = paginationSchema.parse({
      limit: searchParams.get('limit') || 50,
      offset: searchParams.get('offset') || 0,
    });

    const [profiles, total] = await Promise.all([
      prisma.profile.findMany({
        orderBy: { createdAt: 'desc' },
        skip: query.offset,
        take: query.limit,
        include: {
          session: {
            select: {
              id: true,
              companyType: true,
              status: true,
            },
          },
          _count: {
            select: { contactRequests: true },
          },
        },
      }),
      prisma.profile.count(),
    ]);

    return NextResponse.json({
      profiles: profiles.map((profile) => ({
        id: profile.id,
        sessionId: profile.sessionId,
        companyType: profile.session.companyType,
        sessionStatus: profile.session.status,
        focusStages: profile.focusStages,
        dataTypes: profile.dataTypes,
        granularity: profile.granularity,
        complianceLevel: profile.complianceLevel,
        budgetLevel: profile.budgetLevel,
        confidenceScore: profile.confidenceScore,
        contactRequestsCount: profile._count.contactRequests,
        createdAt: profile.createdAt.toISOString(),
      })),
      total,
      hasMore: query.offset + profiles.length < total,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
