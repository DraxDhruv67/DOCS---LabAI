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

    const departments = await prisma.department.findMany({
      orderBy: { code: 'asc' },
      include: {
        studyYears: {
          include: {
            semesters: {
              orderBy: { number: 'asc' },
              include: {
                divisions: {
                  include: { batches: true },
                },
                subjects: true,
              },
            },
            divisions: {
              include: { batches: true },
            },
          },
        },
        subjects: {
          include: {
            semester: true,
            studyYear: true,
          },
        },
        _count: { select: { users: true, subjects: true } },
      },
    });

    return NextResponse.json({ departments });
  } catch (error) {
    return handleApiError(error, 'GET /api/admin/departments');
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { code, name } = await request.json();

    if (!code || !name) {
      return NextResponse.json({ error: 'Department code and name are required' }, { status: 400 });
    }

    const dept = await prisma.department.create({
      data: {
        code: code.trim().toUpperCase(),
        name: name.trim(),
      },
    });

    return NextResponse.json({ department: dept });
  } catch (error) {
    return handleApiError(error, 'POST /api/admin/departments');
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id, code, name } = await request.json();

    if (!id || !code || !name) {
      return NextResponse.json({ error: 'ID, code, and name are required' }, { status: 400 });
    }

    const dept = await prisma.department.update({
      where: { id },
      data: {
        code: code.trim().toUpperCase(),
        name: name.trim(),
      },
    });

    return NextResponse.json({ department: dept });
  } catch (error) {
    return handleApiError(error, 'PUT /api/admin/departments');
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
      return NextResponse.json({ error: 'Department ID is required' }, { status: 400 });
    }

    await prisma.department.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error, 'DELETE /api/admin/departments');
  }
}

