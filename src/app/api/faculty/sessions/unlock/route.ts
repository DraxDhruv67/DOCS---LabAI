import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || (user.role !== 'FACULTY' && user.role !== 'ADMIN')) {
    return NextResponse.json({ error: 'Unauthorized. Faculty or Admin access required.' }, { status: 403 });
  }

  const { sessionId, studentId } = await request.json();
  if (!sessionId || !studentId) {
    return NextResponse.json({ error: 'Session ID and Student ID are required' }, { status: 400 });
  }

  try {
    const session = await prisma.practicalSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    if (user.role === 'FACULTY' && session.facultyId !== user.id) {
      return NextResponse.json({ error: 'You are not assigned to this practical session.' }, { status: 403 });
    }

    const entry = await prisma.sessionEntry.update({
      where: {
        sessionId_studentId: {
          sessionId,
          studentId,
        },
      },
      data: {
        isLocked: false,
        tabSwitchCount: 0,
        unlockedByFaculty: true,
        lastActiveAt: new Date(),
      },
      include: {
        student: { select: { id: true, name: true, rollNo: true } },
      },
    });

    // Notify student that they are allowed to continue
    await prisma.notification.create({
      data: {
        userId: studentId,
        title: '🔓 Lab Workspace Unlocked',
        message: 'Your faculty invigilator has authorized you to continue your practical evaluation.',
        type: 'PRACTICAL',
      },
    });

    // Record audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'FACULTY_UNLOCKED_STUDENT',
        details: JSON.stringify({
          sessionId,
          studentId,
          studentName: entry.student.name,
          rollNo: entry.student.rollNo,
          unlockedBy: user.name,
          timestamp: new Date().toISOString(),
        }),
      },
    });

    return NextResponse.json({ success: true, entry });
  } catch (error: any) {
    console.error('[Unlock Student Error]', error);
    return NextResponse.json({ error: 'Failed to unlock student' }, { status: 500 });
  }
}
