import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { syncPracticalSessionStatus } from '@/lib/sessionStatus';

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
      include: {
        subject: { select: { name: true, code: true } },
      },
    });

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    const effectiveStatus = await syncPracticalSessionStatus(session);

    if (effectiveStatus !== 'ACTIVE') {
      const existing = await prisma.sessionEntry.findUnique({
        where: {
          sessionId_studentId: {
            sessionId,
            studentId: user.id,
          },
        },
      });
      return NextResponse.json({
        success: true,
        isLive: false,
        sessionStatus: effectiveStatus,
        tabSwitchCount: existing?.tabSwitchCount || 0,
        isLocked: existing?.isLocked || false,
      });
    }

    const entry = await prisma.sessionEntry.upsert({
      where: {
        sessionId_studentId: {
          sessionId,
          studentId: user.id,
        },
      },
      update: {},
      create: {
        sessionId,
        studentId: user.id,
        joinedAt: new Date(),
        lastActiveAt: new Date(),
      },
    });

    if (entry.isLocked) {
      return NextResponse.json({
        success: true,
        tabSwitchCount: entry.tabSwitchCount,
        isLocked: true,
      });
    }

    const nextCount = entry.tabSwitchCount + 1;
    const isNowLocked = nextCount >= 3;

    const updatedEntry = await prisma.sessionEntry.update({
      where: { id: entry.id },
      data: {
        tabSwitchCount: nextCount,
        isLocked: isNowLocked,
        lastActiveAt: new Date(),
        unlockedByFaculty: isNowLocked ? false : entry.unlockedByFaculty,
      },
    });

    // If lock limit reached (3 tab switches), alert the faculty & log audit
    if (isNowLocked) {
      if (session.facultyId) {
        await prisma.notification.create({
          data: {
            userId: session.facultyId,
            title: `🚨 Live Lab Workspace Locked: ${user.name}`,
            message: `Student ${user.name} (${user.rollNo || 'Roll N/A'}) exceeded 3 tab switches in ${session.subject?.name || 'Practical Lab'}. Workspace is locked pending your authorization.`,
            type: 'PRACTICAL',
            targetUrl: `/faculty/dashboard?tab=sessions`,
          },
        });
      }

      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'EXAM_LOCKED',
          details: JSON.stringify({
            sessionId,
            subjectCode: session.subject?.code,
            tabSwitchCount: nextCount,
            maxAllowed: 3,
            timestamp: new Date().toISOString(),
          }),
        },
      });
    }

    return NextResponse.json({
      success: true,
      isLive: true,
      sessionStatus: 'ACTIVE',
      tabSwitchCount: updatedEntry.tabSwitchCount,
      isLocked: updatedEntry.isLocked,
    });
  } catch (error: any) {
    console.error('[Session Violation Error]', error);
    return NextResponse.json({ error: 'Failed to record violation' }, { status: 500 });
  }
}
