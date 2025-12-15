// src/app/api/sessions/[sessionId]/profile/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { handleApiError, NotFoundError, BadRequestError } from '@/lib/utils/apiError';
import { sessionIdSchema } from '@/lib/validation/schemas';
import { generateProfile, getProfileCalculationDetails, getCompanyTypeLabel } from '@/lib/engine/profileGenerator';

interface RouteContext {
  params: Promise<{ sessionId: string }>;
}

/**
 * GET /api/sessions/:sessionId/profile - Get or generate profile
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
        profile: true,
      },
    });

    if (!session) {
      throw NotFoundError('Session');
    }

    // Check if session is completed
    if (session.status !== 'COMPLETED') {
      throw BadRequestError('Session is not yet completed');
    }

    // If profile already exists, return it
    if (session.profile) {
      return NextResponse.json({
        id: session.profile.id,
        sessionId: session.profile.sessionId,
        focusStages: session.profile.focusStages,
        dataTypes: session.profile.dataTypes,
        granularity: session.profile.granularity,
        complianceLevel: session.profile.complianceLevel,
        budgetLevel: session.profile.budgetLevel,
        confidenceScore: session.profile.confidenceScore,
        companyType: getCompanyTypeLabel(session.companyType),
        createdAt: session.profile.createdAt,
      });
    }

    // Generate new profile
    const profileData = generateProfile(session);

    // Get all applicable questions for calculation details
    const allQuestions = await prisma.question.findMany({
      where: {
        id: {
          in: session.answers.map(a => a.questionId),
        },
      },
    });

    const calculationDetails = getProfileCalculationDetails(session, allQuestions);

    // Save profile to database
    const profile = await prisma.profile.create({
      data: {
        sessionId,
        focusStages: profileData.focusStages,
        dataTypes: profileData.dataTypes,
        granularity: profileData.granularity,
        complianceLevel: profileData.complianceLevel,
        budgetLevel: profileData.budgetLevel,
        confidenceScore: profileData.confidenceScore,
        rawData: calculationDetails as unknown as object,
      },
    });

    return NextResponse.json({
      id: profile.id,
      sessionId: profile.sessionId,
      focusStages: profile.focusStages,
      dataTypes: profile.dataTypes,
      granularity: profile.granularity,
      complianceLevel: profile.complianceLevel,
      budgetLevel: profile.budgetLevel,
      confidenceScore: profile.confidenceScore,
      companyType: getCompanyTypeLabel(session.companyType),
      createdAt: profile.createdAt,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
