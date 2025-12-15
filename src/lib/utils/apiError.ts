// src/lib/utils/apiError.ts
import { NextResponse } from 'next/server';
import { ApiError } from '@/types';

export class ApiException extends Error {
  public statusCode: number;
  public details?: Record<string, unknown>;

  constructor(statusCode: number, message: string, details?: Record<string, unknown>) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.name = 'ApiException';
  }
}

export function createErrorResponse(
  statusCode: number,
  error: string,
  message: string,
  details?: Record<string, unknown>
): NextResponse<ApiError> {
  return NextResponse.json(
    {
      error,
      message,
      details,
    },
    { status: statusCode }
  );
}

export function handleApiError(error: unknown): NextResponse<ApiError> {
  if (error instanceof ApiException) {
    return createErrorResponse(
      error.statusCode,
      error.name,
      error.message,
      error.details
    );
  }

  if (error instanceof Error) {
    console.error('Unexpected error:', error);
    return createErrorResponse(
      500,
      'InternalServerError',
      process.env.NODE_ENV === 'development' ? error.message : 'An unexpected error occurred'
    );
  }

  console.error('Unknown error:', error);
  return createErrorResponse(500, 'InternalServerError', 'An unexpected error occurred');
}

// Common error factory functions
export const NotFoundError = (resource: string) =>
  new ApiException(404, `${resource} not found`);

export const BadRequestError = (message: string, details?: Record<string, unknown>) =>
  new ApiException(400, message, details);

export const UnauthorizedError = (message: string = 'Unauthorized') =>
  new ApiException(401, message);

export const ForbiddenError = (message: string = 'Forbidden') =>
  new ApiException(403, message);

export const ConflictError = (message: string) =>
  new ApiException(409, message);
