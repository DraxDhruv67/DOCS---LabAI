import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rubrics = await prisma.rubric.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { subjects: true } } },
    });

    return NextResponse.json({ rubrics });
  } catch (error) {
    return handleApiError(error, 'GET /api/admin/rubrics');
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, maxMarks, criteria } = await request.json();

    if (!title || !maxMarks || !Array.isArray(criteria)) {
      return NextResponse.json({ error: 'Title, maxMarks, and criteria array are required' }, { status: 400 });
    }

    const rubric = await prisma.rubric.create({
      data: {
        title: title.trim(),
        maxMarks: parseFloat(maxMarks),
        criteriaJson: JSON.stringify(criteria),
      },
    });

    return NextResponse.json({ rubric });
  } catch (error) {
    return handleApiError(error, 'POST /api/admin/rubrics');
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { id, title, maxMarks, criteria } = await request.json();
    if (!id || !title || !maxMarks || !Array.isArray(criteria)) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    const rubric = await prisma.rubric.update({
      where: { id },
      data: { title: title.trim(), maxMarks: parseFloat(maxMarks), criteriaJson: JSON.stringify(criteria) },
    });
    return NextResponse.json({ rubric });
  } catch (error) {
    return handleApiError(error, 'PUT /api/admin/rubrics');
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const id = new URL(request.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
    await prisma.rubric.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, 'DELETE /api/admin/rubrics');
  }
}
