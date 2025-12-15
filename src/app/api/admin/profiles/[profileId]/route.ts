// src/app/api/admin/profiles/[profileId]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { requireAdminAuth } from '@/lib/auth/admin';
import { handleApiError, NotFoundError } from '@/lib/utils/apiError';
import { z } from 'zod';

const profileIdSchema = z.string().uuid('Invalid profile ID format');

interface RouteParams {
  params: Promise<{ profileId: string }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdminAuth();

    const { profileId } = await params;
    const validatedId = profileIdSchema.parse(profileId);

    const profile = await prisma.profile.findUnique({
      where: { id: validatedId },
      include: {
        session: {
          select: {
            id: true,
            companyType: true,
            stages: true,
            status: true,
            createdAt: true,
          },
        },
        contactRequests: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!profile) {
      throw NotFoundError('Profile');
    }

    return NextResponse.json({
      profile: {
        id: profile.id,
        sessionId: profile.sessionId,
        focusStages: profile.focusStages,
        dataTypes: profile.dataTypes,
        granularity: profile.granularity,
        complianceLevel: profile.complianceLevel,
        budgetLevel: profile.budgetLevel,
        confidenceScore: profile.confidenceScore,
        rawData: profile.rawData,
        createdAt: profile.createdAt.toISOString(),
      },
      session: {
        id: profile.session.id,
        companyType: profile.session.companyType,
        stages: profile.session.stages,
        status: profile.session.status,
        createdAt: profile.session.createdAt.toISOString(),
      },
      contactRequests: profile.contactRequests.map((contact) => ({
        id: contact.id,
        name: contact.name,
        email: contact.email,
        phone: contact.phone,
        company: contact.company,
        message: contact.message,
        status: contact.status,
        createdAt: contact.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdminAuth();

    const { profileId } = await params;
    const validatedId = profileIdSchema.parse(profileId);

    const profile = await prisma.profile.findUnique({
      where: { id: validatedId },
    });

    if (!profile) {
      throw NotFoundError('Profile');
    }

    await prisma.profile.delete({
      where: { id: validatedId },
    });

    return NextResponse.json({
      success: true,
      message: 'Profile deleted successfully',
    });
  } catch (error) {
    return handleApiError(error);
  }
}
