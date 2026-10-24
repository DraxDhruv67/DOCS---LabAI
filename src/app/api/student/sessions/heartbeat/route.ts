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

  try {
    const session = await prisma.practicalSession.findUnique({
      where: { id: sessionId },
      select: { status: true },
    });

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    // Only create a new sessionEntry if the session is currently ACTIVE
    if (session.status !== 'ACTIVE') {
      const existingEntry = await prisma.sessionEntry.findUnique({
        where: {
          sessionId_studentId: {
            sessionId,
            studentId: user.id,
          },
        },
      });

      if (!existingEntry) {
        return NextResponse.json({
          success: true,
          isLive: false,
          isLocked: false,
          tabSwitchCount: 0,
          unlockedByFaculty: false,
        });
      }

      const updated = await prisma.sessionEntry.update({
        where: { id: existingEntry.id },
        data: { lastActiveAt: new Date() },
      });

      return NextResponse.json({
        success: true,
        isLocked: updated.isLocked,
        tabSwitchCount: updated.tabSwitchCount,
        unlockedByFaculty: updated.unlockedByFaculty,
      });
    }

    const entry = await prisma.sessionEntry.upsert({
      where: {
        sessionId_studentId: {
          sessionId,
          studentId: user.id,
        },
      },
      update: {
        lastActiveAt: new Date(),
      },
      create: {
        sessionId,
        studentId: user.id,
        joinedAt: new Date(),
        lastActiveAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      isLocked: entry.isLocked,
      tabSwitchCount: entry.tabSwitchCount,
      unlockedByFaculty: entry.unlockedByFaculty,
    });
  } catch (error: any) {
    console.error('[Heartbeat Error]', error);
    return NextResponse.json({ error: 'Failed to record heartbeat' }, { status: 500 });
  }
}
