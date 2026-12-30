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

    const { name, academicSessionId, departmentId } = await request.json();

    if (!name || !academicSessionId || !departmentId) {
      return NextResponse.json({ error: 'Name, Academic Session, and Department are required' }, { status: 400 });
    }

    const yearSemesterMap: Record<string, { num: number; name: string }[]> = {
      FY: [{ num: 1, name: 'Semester 1' }, { num: 2, name: 'Semester 2' }],
      SY: [{ num: 3, name: 'Semester 3' }, { num: 4, name: 'Semester 4' }],
      TY: [{ num: 5, name: 'Semester 5' }, { num: 6, name: 'Semester 6' }],
      'Final Year': [{ num: 7, name: 'Semester 7' }, { num: 8, name: 'Semester 8' }],
    };

    const semDefs = yearSemesterMap[name.trim()] || [
      { num: 1, name: 'Semester 1' },
      { num: 2, name: 'Semester 2' },
    ];

    const studyYear = await prisma.studyYear.create({
      data: {
        name: name.trim(),
        academicSessionId,
        departmentId,
        semesters: {
          create: semDefs.map((s) => ({
            number: s.num,
            name: s.name,
          })),
        },
      },
      include: {
        semesters: true,
      },
    });

    return NextResponse.json({ studyYear });
  } catch (error) {
    return handleApiError(error, 'POST /api/admin/study-years');
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { id, name, academicSessionId, departmentId } = await request.json();
    if (!id || !name) return NextResponse.json({ error: 'ID and name required' }, { status: 400 });
    const dataToUpdate: any = { name: name.trim() };
    if (academicSessionId) dataToUpdate.academicSessionId = academicSessionId;
    if (departmentId) dataToUpdate.departmentId = departmentId;
    const studyYear = await prisma.studyYear.update({ where: { id }, data: dataToUpdate });
    return NextResponse.json({ studyYear });
  } catch (error) {
    return handleApiError(error, 'PUT /api/admin/study-years');
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const id = new URL(request.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
    await prisma.studyYear.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, 'DELETE /api/admin/study-years');
  }
}

