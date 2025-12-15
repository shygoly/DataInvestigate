// src/app/api/admin/session/route.ts
import { NextResponse } from 'next/server';
import {
  getAdminTokenFromCookies,
  validateAdminToken,
} from '@/lib/auth/admin';
import { handleApiError, UnauthorizedError } from '@/lib/utils/apiError';

export async function GET() {
  try {
    // Get token from cookies
    const token = await getAdminTokenFromCookies();

    if (!token) {
      throw UnauthorizedError('Not authenticated');
    }

    // Validate session
    const session = await validateAdminToken(token);

    if (!session) {
      throw UnauthorizedError('Invalid or expired session');
    }

    return NextResponse.json({
      authenticated: true,
      expiresAt: session.expiresAt.toISOString(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
