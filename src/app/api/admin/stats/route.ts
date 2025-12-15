// src/app/api/admin/stats/route.ts
import { NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { requireAdminAuth } from '@/lib/auth/admin';
import { handleApiError } from '@/lib/utils/apiError';

export async function GET() {
  try {
    await requireAdminAuth();

    // Get all statistics in parallel
    const [
      totalSessions,
      sessionsByStatus,
      totalProfiles,
      totalContacts,
      contactsByStatus,
      totalQuestions,
      recentSessions,
    ] = await Promise.all([
      // Total sessions
      prisma.session.count(),

      // Sessions by status
      prisma.session.groupBy({
        by: ['status'],
        _count: { status: true },
      }),

      // Total profiles
      prisma.profile.count(),

      // Total contact requests
      prisma.contactRequest.count(),

      // Contact requests by status
      prisma.contactRequest.groupBy({
        by: ['status'],
        _count: { status: true },
      }),

      // Total questions
      prisma.question.count(),

      // Recent sessions (last 5)
      prisma.session.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          status: true,
          companyType: true,
          createdAt: true,
          _count: {
            select: { answers: true },
          },
        },
      }),
    ]);

    // Transform sessions by status to object
    const sessionsStatusMap = sessionsByStatus.reduce(
      (acc, item) => {
        acc[item.status] = item._count.status;
        return acc;
      },
      {} as Record<string, number>
    );

    // Transform contacts by status to object
    const contactsStatusMap = contactsByStatus.reduce(
      (acc, item) => {
        acc[item.status] = item._count.status;
        return acc;
      },
      {} as Record<string, number>
    );

    return NextResponse.json({
      sessions: {
        total: totalSessions,
        inProgress: sessionsStatusMap['IN_PROGRESS'] || 0,
        completed: sessionsStatusMap['COMPLETED'] || 0,
        abandoned: sessionsStatusMap['ABANDONED'] || 0,
      },
      profiles: {
        total: totalProfiles,
      },
      contacts: {
        total: totalContacts,
        pending: contactsStatusMap['PENDING'] || 0,
        contacted: contactsStatusMap['CONTACTED'] || 0,
        converted: contactsStatusMap['CONVERTED'] || 0,
        closed: contactsStatusMap['CLOSED'] || 0,
      },
      questions: {
        total: totalQuestions,
      },
      recentSessions: recentSessions.map((session) => ({
        id: session.id,
        status: session.status,
        companyType: session.companyType,
        answersCount: session._count.answers,
        createdAt: session.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
