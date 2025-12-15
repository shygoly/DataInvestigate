// src/app/api/admin/logout/route.ts
import { NextResponse } from 'next/server';
import {
  getAdminTokenFromCookies,
  deleteAdminSession,
  clearAdminTokenCookie,
} from '@/lib/auth/admin';
import { handleApiError } from '@/lib/utils/apiError';

export async function POST() {
  try {
    // Get token from cookies
    const token = await getAdminTokenFromCookies();

    // Delete session from database if token exists
    if (token) {
      await deleteAdminSession(token);
    }

    // Clear cookie
    await clearAdminTokenCookie();

    return NextResponse.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    return handleApiError(error);
  }
}
