import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sessions = await prisma.academicSession.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { studyYears: true, timetableSlots: true },
        },
      },
    });

    return NextResponse.json({ sessions });
  } catch (error) {
    return handleApiError(error, 'GET /api/admin/academic-sessions');
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { yearRange, isCurrent } = await request.json();

    if (!yearRange) {
      return NextResponse.json({ error: 'Academic session range is required (e.g. 2026-2027)' }, { status: 400 });
    }

    if (isCurrent) {
      await prisma.academicSession.updateMany({
        data: { isCurrent: false },
      });
    }

    const session = await prisma.academicSession.create({
      data: {
        yearRange: yearRange.trim(),
        isCurrent: isCurrent ?? false,
      },
    });

    return NextResponse.json({ session });
  } catch (error) {
    return handleApiError(error, 'POST /api/admin/academic-sessions');
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, isCurrent } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Session ID is required' }, { status: 400 });
    }

    if (isCurrent) {
      await prisma.academicSession.updateMany({
        data: { isCurrent: false },
      });
    }

    const session = await prisma.academicSession.update({
      where: { id },
      data: { isCurrent },
    });

    return NextResponse.json({ session });
  } catch (error) {
    return handleApiError(error, 'PUT /api/admin/academic-sessions');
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
      return NextResponse.json({ error: 'Session ID is required' }, { status: 400 });
    }

    await prisma.academicSession.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, 'DELETE /api/admin/academic-sessions');
  }
}
