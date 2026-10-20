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

  const session = await prisma.practicalSession.findUnique({ where: { id: sessionId } });
  if (!session) {
    return NextResponse.json({ error: 'Practical session not found' }, { status: 404 });
  }

  let entry = await prisma.sessionEntry.findUnique({
    where: {
      sessionId_studentId: {
        sessionId,
        studentId: user.id,
      },
    },
  });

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
    entry,
    isLocked: entry.isLocked,
    tabSwitchCount: entry.tabSwitchCount,
    unlockedByFaculty: entry.unlockedByFaculty,
  });
}
