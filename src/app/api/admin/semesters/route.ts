import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const studyYearId = searchParams.get('studyYearId');

    const semesters = await prisma.semester.findMany({
      where: studyYearId ? { studyYearId } : undefined,
      orderBy: { number: 'asc' },
      include: {
        studyYear: true,
        divisions: { include: { batches: true } },
        subjects: true,
      },
    });

    return NextResponse.json({ semesters });
  } catch (error) {
    return handleApiError(error, 'GET /api/admin/semesters');
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { studyYearId, number, name } = await request.json();

    if (!studyYearId || !number) {
      return NextResponse.json({ error: 'Study Year ID and Semester Number are required' }, { status: 400 });
    }

    const semName = name?.trim() || `Semester ${number}`;

    const semester = await prisma.semester.create({
      data: {
        studyYearId,
        number: parseInt(number, 10),
        name: semName,
      },
      include: {
        studyYear: true,
        divisions: true,
      },
    });

    return NextResponse.json({ semester });
  } catch (error) {
    return handleApiError(error, 'POST /api/admin/semesters');
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, name, number, studyYearId } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Semester ID is required' }, { status: 400 });
    }

    const updateData: any = {};
    if (name) updateData.name = name.trim();
    if (number) updateData.number = parseInt(number, 10);
    if (studyYearId) updateData.studyYearId = studyYearId;

    const semester = await prisma.semester.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ semester });
  } catch (error) {
    return handleApiError(error, 'PUT /api/admin/semesters');
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Semester ID is required' }, { status: 400 });
    }

    await prisma.semester.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, 'DELETE /api/admin/semesters');
  }
}
