import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { handleApiError } from '@/lib/apiError';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

  const { searchParams } = new URL(request.url);
  const facultyId = searchParams.get('facultyId');
  const batchId = searchParams.get('batchId');
  const subjectId = searchParams.get('subjectId');

  const whereClause: any = {};
  if (facultyId) whereClause.facultyId = facultyId;
  if (batchId) whereClause.batchId = batchId;
  if (subjectId) whereClause.subjectId = subjectId;

  // Open access: allow students to see all active and scheduled practical sessions
  // (Batch barrier lifted so every student can view experiments and attempt them)

  const now = new Date();

  let sessions = await prisma.practicalSession.findMany({
    where: whereClause,
    include: {
      subject: { select: { id: true, code: true, name: true } },
      experiment: {
        select: {
          id: true,
          experimentNo: true,
          title: true,
          description: true,
          questions: {
            include: { testCases: true },
          },
        },
      },
      batch: { select: { id: true, name: true, division: { select: { id: true, name: true } } } },
      faculty: { select: { id: true, name: true, email: true } },
      sessionEntries: {
        select: {
          id: true,
          joinedAt: true,
          lastActiveAt: true,
          tabSwitchCount: true,
          isLocked: true,
          unlockedByFaculty: true,
          student: {
            select: { id: true, name: true, email: true, rollNo: true },
          },
        },
        orderBy: { joinedAt: 'desc' },
      },
      submissions: {
        include: {
          student: { select: { id: true, name: true, rollNo: true, email: true } },
          finalAttempt: {
            select: {
              id: true,
              code: true,
              language: true,
              status: true,
              executionTime: true,
              score: true,
              createdAt: true,
              testResultsJson: true,
            },
          },
          question: { select: { id: true, title: true } },
        },
        orderBy: { submittedAt: 'desc' },
      },
      attempts: {
        select: {
          id: true,
          studentId: true,
          attemptNumber: true,
          code: true,
          language: true,
          status: true,
          executionTime: true,
          score: true,
          createdAt: true,
          question: { select: { id: true, title: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
      _count: { select: { sessionEntries: true, submissions: true } },
    },
    orderBy: { startTime: 'desc' },
  });

  const formatDuration = (ms: number) => {
    if (!ms || ms < 0) return '0s';
    const totalSecs = Math.floor(ms / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  };

    // Dynamically compute status based on current time & enrich with live attendance intelligence
    const statusUpdates = new Map<string, string[]>();
    const nowMs = now.getTime();

    const enrichedSessions = sessions.map((sess) => {
      let computedStatus = sess.status;
      const startMs = new Date(sess.startTime).getTime();
      const endMs = new Date(sess.endTime).getTime();

      if (nowMs >= startMs && nowMs <= endMs) {
        computedStatus = 'ACTIVE';
      } else if (nowMs > endMs) {
        computedStatus = 'COMPLETED';
      } else {
        computedStatus = 'SCHEDULED';
      }

      if (computedStatus !== sess.status) {
        const list = statusUpdates.get(computedStatus) || [];
        list.push(sess.id);
        statusUpdates.set(computedStatus, list);
        sess.status = computedStatus;
      }

      // Compute Live Attendance (heartbeat within 45s) vs Total Historical Appearance
      const entriesWithActive = sess.sessionEntries.map((e) => {
        const lastActiveMs = e.lastActiveAt ? new Date(e.lastActiveAt).getTime() : new Date(e.joinedAt).getTime();
        const isLiveActive = computedStatus === 'ACTIVE' && (nowMs - lastActiveMs <= 45000);

        // Find student submission or latest attempt
        const studentSub = sess.submissions.find((sub) => sub.studentId === e.student.id);
        const studentLatestAttempt = sess.attempts.find((att) => att.studentId === e.student.id);
        const studentAttempts = sess.attempts.filter((att) => att.studentId === e.student.id);

        let timeTaken = 'N/A';
        let timeTakenMs = 0;
        const joinedMs = new Date(e.joinedAt).getTime();

        if (studentSub) {
          const subMs = new Date(studentSub.submittedAt).getTime();
          timeTakenMs = Math.max(0, subMs - joinedMs);
          timeTaken = formatDuration(timeTakenMs);
        } else if (studentLatestAttempt) {
          const attMs = new Date(studentLatestAttempt.createdAt).getTime();
          timeTakenMs = Math.max(0, attMs - joinedMs);
          timeTaken = `${formatDuration(timeTakenMs)} (In Progress)`;
        } else {
          timeTakenMs = Math.max(0, nowMs - joinedMs);
          timeTaken = `${formatDuration(timeTakenMs)} (In Lab)`;
        }

        const studentCode = studentSub?.finalAttempt?.code || studentLatestAttempt?.code || null;
        const codeLanguage = studentSub?.finalAttempt?.language || studentLatestAttempt?.language || null;
        const executionTime = studentSub?.finalAttempt?.executionTime ?? studentLatestAttempt?.executionTime ?? null;
        const questionTitle = studentSub?.question?.title || studentLatestAttempt?.question?.title || sess.experiment?.title || 'Practical Task';

        return {
          ...e,
          isLiveActive,
          hasSubmitted: !!studentSub,
          submittedAt: studentSub?.submittedAt || null,
          timeTaken,
          timeTakenMs,
          code: studentCode,
          language: codeLanguage,
          executionTime,
          score: studentSub?.totalScore ?? studentLatestAttempt?.score ?? 0,
          attemptCount: studentAttempts.length,
          attemptStatus: studentSub ? 'SUBMITTED' : (studentLatestAttempt?.status || 'NOT_STARTED'),
          questionTitle,
        };
      });

      const liveActiveCount = entriesWithActive.filter((e) => e.isLiveActive).length;
      const lockedStudentsCount = entriesWithActive.filter((e) => e.isLocked).length;

      const safeExperiment =
        user.role === 'STUDENT' && sess.experiment
          ? {
              ...sess.experiment,
              questions: sess.experiment.questions.map((q) => ({
                ...q,
                testCases: q.testCases.filter((tc) => !tc.isHidden),
              })),
            }
          : sess.experiment;

      return {
        ...sess,
        experiment: safeExperiment,
        sessionEntries: entriesWithActive,
        liveActiveCount,
        totalAppearedCount: entriesWithActive.length,
        lockedStudentsCount,
      };
    });

    if (statusUpdates.size > 0) {
      await Promise.all(
        Array.from(statusUpdates.entries()).map(([nextStatus, ids]) =>
          prisma.practicalSession.updateMany({
            where: { id: { in: ids } },
            data: { status: nextStatus },
          })
        )
      );
    }

    return NextResponse.json({ sessions: enrichedSessions });
  } catch (error) {
    return handleApiError(error, 'GET /api/faculty/sessions');
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'FACULTY') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { subjectId, experimentId, batchId, startTime, endTime } = await request.json();

    if (!subjectId || !experimentId || !batchId) {
      return NextResponse.json({ error: 'Subject, Experiment, and Batch are required' }, { status: 400 });
    }

    const now = new Date();
    const start = startTime ? new Date(startTime) : now;
    const end = endTime ? new Date(endTime) : new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 hours

    let status = 'SCHEDULED';
    if (now >= start && now <= end) status = 'ACTIVE';
    else if (now > end) status = 'COMPLETED';

    const session = await prisma.practicalSession.create({
      data: {
        subjectId,
        experimentId,
        batchId,
        facultyId: user.id,
        startTime: start,
        endTime: end,
        status,
        isLeaderboardPublished: false,
      },
    });

    return NextResponse.json({ session });
  } catch (error) {
    return handleApiError(error, 'POST /api/faculty/sessions');
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'FACULTY') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { sessionId, isLeaderboardPublished, status } = await request.json();

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID is required' }, { status: 400 });
    }

    const updateData: any = {};
    if (isLeaderboardPublished !== undefined) {
      updateData.isLeaderboardPublished = Boolean(isLeaderboardPublished);
    }

    if (status === 'ACTIVE') {
      const now = new Date();
      updateData.status = 'ACTIVE';
      updateData.startTime = now;
      updateData.endTime = new Date(now.getTime() + 2 * 60 * 60 * 1000); // Active for 2 hours
    } else if (status === 'COMPLETED') {
      updateData.status = 'COMPLETED';
      updateData.endTime = new Date();
    }

    const session = await prisma.practicalSession.update({
      where: { id: sessionId },
      data: updateData,
    });

    return NextResponse.json({ session });
  } catch (error) {
    return handleApiError(error, 'PUT /api/faculty/sessions');
  }
}
