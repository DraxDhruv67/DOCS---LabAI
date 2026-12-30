import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const facultyId = searchParams.get('facultyId');
    const batchId = searchParams.get('batchId');

    const whereClause: any = {};
    if (facultyId) whereClause.facultyId = facultyId;
    if (batchId) whereClause.batchId = batchId;

    const timetableSlots = await prisma.timetableSlot.findMany({
      where: whereClause,
      include: {
        academicSession: { select: { yearRange: true } },
        department: { select: { code: true } },
        studyYear: { select: { name: true } },
        division: { select: { name: true } },
        batch: { select: { name: true } },
        subject: { select: { code: true, name: true } },
        faculty: { select: { name: true, email: true } },
      },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });

    return NextResponse.json({ timetableSlots });
  } catch (error) {
    return handleApiError(error, 'GET /api/admin/timetable');
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      academicSessionId,
      departmentId,
      studyYearId,
      divisionId,
      batchId,
      subjectId,
      facultyId,
      dayOfWeek,
      startTime,
      endTime,
      roomNo,
    } = await request.json();

    if (!academicSessionId || !subjectId || !batchId || !facultyId || !dayOfWeek || !startTime || !endTime) {
      return NextResponse.json({ error: 'Missing required timetable slot parameters' }, { status: 400 });
    }

    let finalDeptId = departmentId;
    let finalStudyYearId = studyYearId;
    let finalDivisionId = divisionId;

    if (!finalDeptId || !finalStudyYearId || !finalDivisionId) {
      const batchInfo = await prisma.batch.findUnique({
        where: { id: batchId },
        include: {
          division: {
            include: {
              studyYear: true,
              semester: {
                include: {
                  studyYear: true,
                },
              },
            },
          },
        },
      });
      if (batchInfo) {
        finalDivisionId = batchInfo.divisionId;
        const sy = batchInfo.division.studyYear || batchInfo.division.semester?.studyYear;
        finalStudyYearId = sy?.id || batchInfo.division.studyYearId || '';
        finalDeptId = sy?.departmentId || departmentId || '';
      }
    }

    const slot = await prisma.timetableSlot.create({
      data: {
        academicSessionId,
        departmentId: finalDeptId,
        studyYearId: finalStudyYearId,
        divisionId: finalDivisionId,
        batchId,
        subjectId,
        facultyId,
        dayOfWeek: dayOfWeek.toUpperCase(),
        startTime,
        endTime,
        roomNo: roomNo || 'Lab Workspace',
      },
    });

    return NextResponse.json({ timetableSlot: slot });
  } catch (error) {
    return handleApiError(error, 'POST /api/admin/timetable');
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
      return NextResponse.json({ error: 'Slot ID is required' }, { status: 400 });
    }

    await prisma.timetableSlot.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, 'DELETE /api/admin/timetable');
  }
}
