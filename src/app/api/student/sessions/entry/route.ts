import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'STUDENT') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { sessionId } = await request.json();

  if (!sessionId) {
    return NextResponse.json({ error: 'Session ID is required' }, { status: 400 });
  }

  const session = await prisma.practicalSession.findUnique({
    where: { id: sessionId },
    include: { batch: { include: { division: true } } },
  });
  if (!session) {
    return NextResponse.json({ error: 'Practical session not found' }, { status: 404 });
  }

  // Strict Security Isolation: Prevent cross-batch entry
  if (session.batchId !== user.batchId) {
    const sessionBatchName = session.batch?.name ? `${session.batch.name} (${session.batch.division?.name || ''})` : 'another batch';
    return NextResponse.json({
      error: `Access Denied: This laboratory session is allocated to ${sessionBatchName}. You are not assigned to this cohort.`,
    }, { status: 403 });
  }

  let entry = await prisma.sessionEntry.findUnique({
    where: {
      sessionId_studentId: {
        sessionId,
        studentId: user.id,
      },
    },
  });

  // Strict Live-Lab Attendance Enforcement:
  // Attendance (sessionEntry creation) is ONLY recorded when the session is currently live (ACTIVE).
  if (session.status !== 'ACTIVE') {
    if (!entry) {
      // Session is SCHEDULED or COMPLETED and student did not attend while live.
      // Do NOT create an attendance record.
      return NextResponse.json({
        success: true,
        isLive: false,
        attendanceRecorded: false,
        entry: null,
        isLocked: false,
        tabSwitchCount: 0,
        unlockedByFaculty: false,
        message: session.status === 'SCHEDULED'
          ? 'Session is scheduled and not yet live. Attendance is only recorded during live sessions.'
          : 'Session is completed. Attendance was not recorded as you did not attend during the live session.',
      });
    } else {
      // Student previously attended during live session; retain their attendance record
      return NextResponse.json({
        success: true,
        isLive: false,
        attendanceRecorded: true,
        entry,
        isLocked: entry.isLocked,
        tabSwitchCount: entry.tabSwitchCount,
        unlockedByFaculty: entry.unlockedByFaculty,
      });
    }
  }

  // Session IS ACTIVE (Live Lab)
  if (!entry) {
    entry = await prisma.sessionEntry.create({
      data: {
        sessionId,
        studentId: user.id,
        joinedAt: new Date(),
        lastActiveAt: new Date(),
      },
    });
  } else {
    entry = await prisma.sessionEntry.update({
      where: { id: entry.id },
      data: { lastActiveAt: new Date() },
    });
  }

  return NextResponse.json({
    success: true,
    isLive: true,
    attendanceRecorded: true,
    entry,
    isLocked: entry.isLocked,
    tabSwitchCount: entry.tabSwitchCount,
    unlockedByFaculty: entry.unlockedByFaculty,
  });
}
