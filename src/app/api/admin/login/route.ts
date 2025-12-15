// src/app/api/admin/login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { adminLoginSchema } from '@/lib/validation/schemas';
import {
  validateCredentials,
  createAdminSession,
  setAdminTokenCookie,
} from '@/lib/auth/admin';
import { handleApiError, BadRequestError, UnauthorizedError } from '@/lib/utils/apiError';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const parseResult = adminLoginSchema.safeParse(body);
    if (!parseResult.success) {
      throw BadRequestError('Invalid input', {
        errors: parseResult.error.flatten().fieldErrors,
      });
    }

    const { email, password } = parseResult.data;

    // Validate credentials
    if (!validateCredentials(email, password)) {
      throw UnauthorizedError('Invalid email or password');
    }

    // Create session
    const session = await createAdminSession(email);

    // Set cookie
    await setAdminTokenCookie(session.token, session.expiresAt);

    return NextResponse.json({
      success: true,
      email: session.email,
      expiresAt: session.expiresAt.toISOString(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
