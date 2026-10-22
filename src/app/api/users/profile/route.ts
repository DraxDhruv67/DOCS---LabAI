import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.id },
      include: {
        department: true,
        batch: {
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
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let stats: any = {};

    if (user.role === 'ADMIN') {
      const studentCount = await prisma.user.count({ where: { role: 'STUDENT' } });
      const facultyCount = await prisma.user.count({ where: { role: 'FACULTY' } });
      const deptCount = await prisma.department.count();
      const subjectCount = await prisma.subject.count();
      stats = { studentCount, facultyCount, deptCount, subjectCount };
    } else if (user.role === 'FACULTY') {
      const allocations = await prisma.subjectFacultyBatch.findMany({
        where: { facultyId: user.id },
      });
      const sessionsCount = await prisma.practicalSession.count({
        where: { facultyId: user.id },
      });
      stats = {
        allocatedSubjectsCount: new Set(allocations.map((a) => a.subjectId)).size,
        allocatedBatchesCount: allocations.length,
        sessionsConducted: sessionsCount,
      };
    } else if (user.role === 'STUDENT') {
      const attemptsCount = await prisma.attempt.count({
        where: { studentId: user.id },
      });
      const passedAttempts = await prisma.attempt.count({
        where: { studentId: user.id, status: 'PASSED' },
      });
      const attendedSessions = await prisma.sessionEntry.count({
        where: { studentId: user.id },
      });
      stats = {
        totalAttempts: attemptsCount,
        passedAttempts,
        attendedSessions,
      };
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        rollNo: user.rollNo,
        employeeId: user.employeeId,
        createdAt: user.createdAt,
        department: user.department ? { id: user.department.id, name: user.department.name, code: user.department.code } : null,
        batch: user.batch ? {
          id: user.batch.id,
          name: user.batch.name,
          division: user.batch.division ? {
            name: user.batch.division.name,
            studyYear: user.batch.division.studyYear?.name || user.batch.division.semester?.studyYear?.name || null,
            semester: user.batch.division.semester?.name || null,
          } : null,
        } : null,
      },
      stats,
    });
  } catch (error) {
    console.error('Profile GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch user profile' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, currentPassword, newPassword } = await request.json();

    const user = await prisma.user.findUnique({
      where: { id: session.id },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const updateData: any = {};

    if (name && typeof name === 'string' && name.trim().length > 0) {
      updateData.name = name.trim();
    }

    // Handle password change if requested
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { error: 'Current password is required to change password' },
          { status: 400 }
        );
      }

      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: 'New password must be at least 6 characters long' },
          { status: 400 }
        );
      }

      const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isMatch) {
        return NextResponse.json(
          { error: 'Current password is incorrect' },
          { status: 400 }
        );
      }

      const salt = await bcrypt.genSalt(10);
      updateData.passwordHash = await bcrypt.hash(newPassword, salt);
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    console.error('Profile PUT error:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
