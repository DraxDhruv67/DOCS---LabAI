import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'STUDENT') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Open access: return all curriculum subjects so every student can view and attempt experiments
  const subjects = await prisma.subject.findMany({
    orderBy: { name: 'asc' },
  });

  return NextResponse.json({ subjects });
}
