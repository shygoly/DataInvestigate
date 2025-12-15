// src/lib/auth/admin.ts
import { randomUUID } from 'crypto';
import { cookies } from 'next/headers';
import prisma from '@/lib/db/prisma';
import { UnauthorizedError } from '@/lib/utils/apiError';

// Admin credentials - hardcoded as per requirement
const ADMIN_EMAIL = 'guoliang@szchada.com';
const ADMIN_PASSWORD = 'admin123';

// Cookie name for admin token
export const ADMIN_TOKEN_COOKIE = 'admin_token';

// Session duration: 24 hours in milliseconds
const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;

/**
 * Validates admin credentials against hardcoded values
 */
export function validateCredentials(email: string, password: string): boolean {
  return email === ADMIN_EMAIL && password === ADMIN_PASSWORD;
}

/**
 * Generates a secure random token
 */
export function generateToken(): string {
  return randomUUID();
}

/**
 * Creates a new admin session in the database
 */
export async function createAdminSession(email: string) {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  const session = await prisma.adminSession.create({
    data: {
      token,
      expiresAt,
    },
  });

  return {
    token: session.token,
    expiresAt: session.expiresAt,
    email,
  };
}

/**
 * Validates an admin token and returns the session if valid
 */
export async function validateAdminToken(token: string) {
  const session = await prisma.adminSession.findUnique({
    where: { token },
  });

  if (!session) {
    return null;
  }

  // Check if session has expired
  if (new Date() > session.expiresAt) {
    // Clean up expired session
    await prisma.adminSession.delete({ where: { id: session.id } });
    return null;
  }

  return session;
}

/**
 * Deletes an admin session (logout)
 */
export async function deleteAdminSession(token: string): Promise<void> {
  await prisma.adminSession.deleteMany({
    where: { token },
  });
}

/**
 * Cleans up all expired admin sessions
 */
export async function cleanupExpiredSessions(): Promise<number> {
  const result = await prisma.adminSession.deleteMany({
    where: {
      expiresAt: {
        lt: new Date(),
      },
    },
  });
  return result.count;
}

/**
 * Gets admin token from cookies
 */
export async function getAdminTokenFromCookies(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_TOKEN_COOKIE)?.value ?? null;
}

/**
 * Sets admin token cookie
 */
export async function setAdminTokenCookie(token: string, expiresAt: Date): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: expiresAt,
    path: '/',
  });
}

/**
 * Clears admin token cookie
 */
export async function clearAdminTokenCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_TOKEN_COOKIE);
}

/**
 * Middleware helper: Validates admin auth from request cookies
 * Throws UnauthorizedError if not authenticated
 */
export async function requireAdminAuth() {
  const token = await getAdminTokenFromCookies();

  if (!token) {
    throw UnauthorizedError('Admin authentication required');
  }

  const session = await validateAdminToken(token);

  if (!session) {
    throw UnauthorizedError('Invalid or expired admin session');
  }

  return session;
}
