// src/app/api/questions/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { handleApiError } from '@/lib/utils/apiError';
import { QuestionOption } from '@/types';
import { QuestionCategory, Prisma } from '@prisma/client';

// Force dynamic rendering since we use request.url
export const dynamic = 'force-dynamic';

/**
 * GET /api/questions - Get all questions (optionally filtered by category)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    const where: Prisma.QuestionWhereInput = category
      ? { category: category as QuestionCategory }
      : {};

    const questions = await prisma.question.findMany({
      where,
      orderBy: [{ category: 'asc' }, { orderIndex: 'asc' }],
    });

    return NextResponse.json(
      questions.map(q => ({
        id: q.id,
        code: q.code,
        category: q.category,
        text: q.text,
        type: q.type,
        options: q.options as unknown as QuestionOption[],
        weight: q.weight,
        isRequired: q.isRequired,
      }))
    );
  } catch (error) {
    return handleApiError(error);
  }
}
