// src/app/api/sessions/profile/[profileId]/contact/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { z } from 'zod';
import { handleApiError, BadRequestError, NotFoundError } from '@/lib/utils/apiError';

const contactRequestSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone is required'),
  company: z.string().optional(),
  message: z.string().optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: { profileId: string } }
) {
  try {
    const { profileId } = params;

    // Verify profile exists
    const profile = await prisma.profile.findUnique({
      where: { id: profileId },
    });

    if (!profile) {
      throw NotFoundError('Profile not found');
    }

    // Parse and validate request body
    const body = await request.json();
    const parseResult = contactRequestSchema.safeParse(body);

    if (!parseResult.success) {
      throw BadRequestError('Invalid input', {
        errors: parseResult.error.flatten().fieldErrors,
      });
    }

    const { name, email, phone, company, message } = parseResult.data;

    // Create contact request
    const contactRequest = await prisma.contactRequest.create({
      data: {
        profileId,
        name,
        email,
        phone,
        company: company || null,
        message: message || null,
        status: 'PENDING',
      },
    });

    // TODO: Send email notification to sales team
    // This would be implemented using nodemailer with SMTP config from env

    return NextResponse.json(
      {
        success: true,
        id: contactRequest.id,
        message: 'Contact request submitted successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
