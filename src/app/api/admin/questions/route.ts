// src/app/api/admin/questions/route.ts
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import { requireAdminAuth } from '@/lib/auth/admin';
import { handleApiError, BadRequestError } from '@/lib/utils/apiError';
import { paginationSchema } from '@/lib/validation/schemas';
import { z } from 'zod';

const querySchema = paginationSchema.extend({
  category: z.string().optional(),
});

const createQuestionSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  category: z.enum([
    'A_ENTERPRISE',
    'B_RND',
    'C_CLINICAL',
    'D_MARKET_ACCESS',
    'E_COMMERCIAL',
    'F_COMPETITION',
    'G_GOVERNANCE',
    'H_BUDGET',
  ]),
  text: z.string().min(1, 'Question text is required'),
  type: z.enum(['SINGLE_CHOICE', 'MULTI_CHOICE']),
  options: z.array(
    z.object({
      value: z.string().min(1),
      label: z.string().min(1),
    })
  ).min(2, 'At least 2 options required'),
  weight: z.number().int().min(1).max(10).default(5),
  sensitivityLevel: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('LOW'),
  isRequired: z.boolean().default(false),
  orderIndex: z.number().int().default(0),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdminAuth();

    const { searchParams } = new URL(request.url);
    const query = querySchema.parse({
      limit: searchParams.get('limit') || 100,
      offset: searchParams.get('offset') || 0,
      category: searchParams.get('category') || undefined,
    });

    const where = query.category
      ? { category: query.category as never }
      : {};

    const [questions, total] = await Promise.all([
      prisma.question.findMany({
        where,
        orderBy: [{ category: 'asc' }, { orderIndex: 'asc' }],
        skip: query.offset,
        take: query.limit,
        include: {
          _count: {
            select: { answers: true, triggerRules: true },
          },
        },
      }),
      prisma.question.count({ where }),
    ]);

    return NextResponse.json({
      questions: questions.map((question) => ({
        id: question.id,
        code: question.code,
        category: question.category,
        text: question.text,
        type: question.type,
        options: question.options,
        weight: question.weight,
        sensitivityLevel: question.sensitivityLevel,
        isRequired: question.isRequired,
        orderIndex: question.orderIndex,
        answersCount: question._count.answers,
        triggerRulesCount: question._count.triggerRules,
        createdAt: question.createdAt.toISOString(),
        updatedAt: question.updatedAt.toISOString(),
      })),
      total,
      hasMore: query.offset + questions.length < total,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminAuth();

    const body = await request.json();
    const parseResult = createQuestionSchema.safeParse(body);
    if (!parseResult.success) {
      throw BadRequestError('Invalid input', {
        errors: parseResult.error.flatten().fieldErrors,
      });
    }

    // Check if code already exists
    const existing = await prisma.question.findUnique({
      where: { code: parseResult.data.code },
    });

    if (existing) {
      throw BadRequestError('Question code already exists');
    }

    const question = await prisma.question.create({
      data: parseResult.data,
    });

    return NextResponse.json({
      question: {
        id: question.id,
        code: question.code,
        category: question.category,
        text: question.text,
        type: question.type,
        options: question.options,
        weight: question.weight,
        sensitivityLevel: question.sensitivityLevel,
        isRequired: question.isRequired,
        orderIndex: question.orderIndex,
        createdAt: question.createdAt.toISOString(),
      },
    }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
