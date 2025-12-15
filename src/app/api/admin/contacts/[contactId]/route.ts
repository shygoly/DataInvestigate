// src/app/api/admin/contacts/[contactId]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { requireAdminAuth } from '@/lib/auth/admin';
import { handleApiError, NotFoundError, BadRequestError } from '@/lib/utils/apiError';
import { contactStatusUpdateSchema } from '@/lib/validation/schemas';
import { z } from 'zod';

const contactIdSchema = z.string().uuid('Invalid contact ID format');

interface RouteParams {
  params: Promise<{ contactId: string }>;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdminAuth();

    const { contactId } = await params;
    const validatedId = contactIdSchema.parse(contactId);

    const body = await request.json();
    const parseResult = contactStatusUpdateSchema.safeParse(body);
    if (!parseResult.success) {
      throw BadRequestError('Invalid input', {
        errors: parseResult.error.flatten().fieldErrors,
      });
    }

    const contact = await prisma.contactRequest.findUnique({
      where: { id: validatedId },
    });

    if (!contact) {
      throw NotFoundError('Contact request');
    }

    const updated = await prisma.contactRequest.update({
      where: { id: validatedId },
      data: { status: parseResult.data.status },
    });

    return NextResponse.json({
      contact: {
        id: updated.id,
        status: updated.status,
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdminAuth();

    const { contactId } = await params;
    const validatedId = contactIdSchema.parse(contactId);

    const contact = await prisma.contactRequest.findUnique({
      where: { id: validatedId },
    });

    if (!contact) {
      throw NotFoundError('Contact request');
    }

    await prisma.contactRequest.delete({
      where: { id: validatedId },
    });

    return NextResponse.json({
      success: true,
      message: 'Contact request deleted successfully',
    });
  } catch (error) {
    return handleApiError(error);
  }
}
