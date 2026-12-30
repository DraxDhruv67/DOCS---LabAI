import { prisma } from './prisma';

/**
 * Computes and persists the effective live status of a PracticalSession.
 * Ensures SCHEDULED sessions automatically become ACTIVE when within [startTime, endTime]
 * even if faculty have not refreshed their dashboard yet.
 */
export async function syncPracticalSessionStatus(session: {
  id: string;
  status: string;
  startTime: Date;
  endTime: Date;
}): Promise<'SCHEDULED' | 'ACTIVE' | 'COMPLETED'> {
  // Respect explicit early completion
  if (session.status === 'COMPLETED') {
    return 'COMPLETED';
  }

  const nowMs = Date.now();
  const startMs = new Date(session.startTime).getTime();
  const endMs = new Date(session.endTime).getTime();

  let computed: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' = 'SCHEDULED';
  if (nowMs > endMs) {
    computed = 'COMPLETED';
  } else if (nowMs >= startMs && nowMs <= endMs) {
    computed = 'ACTIVE';
  }

  if (computed !== session.status) {
    await prisma.practicalSession.update({
      where: { id: session.id },
      data: { status: computed },
    });
  }

  return computed;
}
