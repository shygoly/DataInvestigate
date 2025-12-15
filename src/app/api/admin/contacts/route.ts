// src/app/api/admin/contacts/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { requireAdminAuth } from '@/lib/auth/admin';
import { handleApiError } from '@/lib/utils/apiError';
import { paginationSchema } from '@/lib/validation/schemas';
import { z } from 'zod';

const querySchema = paginationSchema.extend({
  status: z.enum(['PENDING', 'CONTACTED', 'CONVERTED', 'CLOSED']).optional(),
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

    const [contacts, total] = await Promise.all([
      prisma.contactRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: query.offset,
        take: query.limit,
        include: {
          profile: {
            select: {
              id: true,
              sessionId: true,
              complianceLevel: true,
              budgetLevel: true,
              confidenceScore: true,
            },
          },
        },
      }),
      prisma.contactRequest.count({ where }),
    ]);

    return NextResponse.json({
      contacts: contacts.map((contact) => ({
        id: contact.id,
        name: contact.name,
        email: contact.email,
        phone: contact.phone,
        company: contact.company,
        message: contact.message,
        status: contact.status,
        profileId: contact.profileId,
        sessionId: contact.profile.sessionId,
        complianceLevel: contact.profile.complianceLevel,
        budgetLevel: contact.profile.budgetLevel,
        confidenceScore: contact.profile.confidenceScore,
        createdAt: contact.createdAt.toISOString(),
        updatedAt: contact.updatedAt.toISOString(),
      })),
      total,
      hasMore: query.offset + contacts.length < total,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
