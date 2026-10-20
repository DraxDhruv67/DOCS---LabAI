import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { action, details } = await request.json();

    const audit = await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: action || 'TAB_SWITCH_VIOLATION',
        details: typeof details === 'string' ? details : JSON.stringify(details || {}),
      },
    });

    return NextResponse.json({ success: true, auditId: audit.id });
  } catch (error: any) {
    console.error('[Violations API Error]', error);
    return NextResponse.json({ error: 'Failed to record violation' }, { status: 500 });
  }
}
