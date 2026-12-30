import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, studyYearId, semesterId } = await request.json();

    if (!name || (!studyYearId && !semesterId)) {
      return NextResponse.json({ error: 'Division name and Study Year / Semester ID are required' }, { status: 400 });
    }

    let finalStudyYearId = studyYearId;
    let finalSemesterId = semesterId;

    if (finalSemesterId && !finalStudyYearId) {
      const sem = await prisma.semester.findUnique({ where: { id: finalSemesterId } });
      if (sem) finalStudyYearId = sem.studyYearId;
    } else if (finalStudyYearId && !finalSemesterId) {
      const sem = await prisma.semester.findFirst({ where: { studyYearId: finalStudyYearId }, orderBy: { number: 'asc' } });
      if (sem) finalSemesterId = sem.id;
    }

    const division = await prisma.division.create({
      data: {
        name: name.trim(),
        studyYearId: finalStudyYearId || null,
        semesterId: finalSemesterId || null,
      },
      include: {
        semester: true,
        studyYear: true,
        batches: true,
      },
    });

    return NextResponse.json({ division });
  } catch (error) {
    return handleApiError(error, 'POST /api/admin/divisions');
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { id, name, studyYearId, semesterId } = await request.json();
    if (!id || !name) return NextResponse.json({ error: 'ID and name required' }, { status: 400 });
    const dataToUpdate: any = { name: name.trim() };
    if (studyYearId !== undefined) dataToUpdate.studyYearId = studyYearId;
    if (semesterId !== undefined) dataToUpdate.semesterId = semesterId;
    const division = await prisma.division.update({ where: { id }, data: dataToUpdate });
    return NextResponse.json({ division });
  } catch (error) {
    return handleApiError(error, 'PUT /api/admin/divisions');
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const id = new URL(request.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
    await prisma.division.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, 'DELETE /api/admin/divisions');
  }
}
