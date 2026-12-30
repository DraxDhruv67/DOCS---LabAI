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
  const type = searchParams.get('type') || 'summary';

  if (type === 'leaderboard') {
    // Check if leaderboard has been published by faculty for any completed session
    const publishedSession = await prisma.practicalSession.findFirst({
      where: { isLeaderboardPublished: true },
    });

    // If student and no session has published leaderboard, reject access
    if (user.role === 'STUDENT' && !publishedSession) {
      return NextResponse.json({
        leaderboard: [],
        isPublished: false,
        message: 'Leaderboard will be visible once published by faculty following practical evaluation.',
      });
    }

    const students = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      select: {
        id: true,
        name: true,
        rollNo: true,
        batch: { select: { name: true, division: { select: { name: true } } } },
        submissions: {
          where: { status: 'PUBLISHED' },
          select: { totalScore: true },
        },
        attempts: {
          select: { id: true, status: true },
        },
      },
    });

    const leaderboard = students
      .map((st) => {
        const totalMarks = st.submissions.reduce((acc, curr) => acc + curr.totalScore, 0);
        const passedAttempts = st.attempts.filter((a) => a.status === 'PASSED').length;
        const totalAttempts = st.attempts.length;
        const passRate = totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 100) : 0;
        return {
          id: st.id,
          name: st.name,
          rollNo: st.rollNo || 'N/A',
          batch: st.batch ? `${st.batch.division.name} - ${st.batch.name}` : 'Unassigned',
          totalMarks,
          totalSubmissions: st.submissions.length,
          passRate,
        };
      })
      .sort((a, b) => b.totalMarks - a.totalMarks);

    return NextResponse.json({ leaderboard, isPublished: true });
  }

  if (user.role === 'STUDENT') {
    const attempts = await prisma.attempt.findMany({
      where: { studentId: user.id },
      include: { question: { select: { difficulty: true } } },
    });

    const submissions = await prisma.submission.findMany({
      where: { studentId: user.id },
      include: { question: { select: { difficulty: true } } },
    });

    const assignmentSubmissions = await prisma.assignmentSubmission.findMany({
      where: { studentId: user.id },
    });

    const easyPassed = attempts.filter((a) => a.question.difficulty === 'EASY' && a.status === 'PASSED').length;
    const mediumPassed = attempts.filter((a) => a.question.difficulty === 'MEDIUM' && a.status === 'PASSED').length;
    const hardPassed = attempts.filter((a) => a.question.difficulty === 'HARD' && a.status === 'PASSED').length;

    return NextResponse.json({
      role: 'STUDENT',
      stats: {
        totalAttempts: attempts.length,
        passedAttempts: attempts.filter((a) => a.status === 'PASSED').length,
        totalSubmissions: submissions.length,
        publishedMarksCount: submissions.filter((s) => s.status === 'PUBLISHED').length,
        assignmentSubmissionsCount: assignmentSubmissions.length,
        difficultyProgression: {
          easyPassed,
          mediumPassed,
          hardPassed,
        },
      },
    });
  }

  if (user.role === 'FACULTY') {
    const totalStudents = await prisma.user.count({ where: { role: 'STUDENT' } });
    const totalSessions = await prisma.practicalSession.count({ where: { facultyId: user.id } });
    const totalSubmissions = await prisma.submission.count({
      where: { session: { facultyId: user.id } },
    });

    const allStudents = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      select: { id: true, name: true, rollNo: true, submissions: { select: { id: true } } },
    });

    const nonSubmitters = allStudents
      .filter((s) => s.submissions.length === 0)
      .map((s) => ({ id: s.id, name: s.name, rollNo: s.rollNo }));

    return NextResponse.json({
      role: 'FACULTY',
      stats: {
        totalStudents,
        totalSessions,
        totalSubmissions,
        nonSubmittersCount: nonSubmitters.length,
        nonSubmitters,
      },
    });
  }

  // ADMIN Analytics: Full Sessions Audit, Attendance, and Code Writing Execution Telemetry
  const totalStudents = await prisma.user.count({ where: { role: 'STUDENT' } });
  const totalFaculty = await prisma.user.count({ where: { role: 'FACULTY' } });
  const totalSubjects = await prisma.subject.count();
  const totalSessions = await prisma.practicalSession.count();
  const totalSubmissions = await prisma.submission.count();
  const totalAttempts = await prisma.attempt.count();

  const allSessions = await prisma.practicalSession.findMany({
    include: {
      subject: { select: { id: true, code: true, name: true } },
      experiment: { select: { id: true, experimentNo: true, title: true } },
      batch: {
        select: {
          id: true,
          name: true,
          division: {
            select: {
              id: true,
              name: true,
              studyYear: { select: { name: true } },
            },
          },
        },
      },
      faculty: { select: { id: true, name: true, email: true } },
      sessionEntries: {
        include: {
          student: {
            select: { id: true, name: true, email: true, rollNo: true },
          },
        },
        orderBy: { joinedAt: 'desc' },
      },
      submissions: {
        include: {
          student: {
            select: { id: true, name: true, rollNo: true },
          },
        },
      },
      attempts: {
        select: {
          id: true,
          studentId: true,
          status: true,
          createdAt: true,
        },
      },
    },
    orderBy: { startTime: 'desc' },
  });

  const sessionsTelemetry = allSessions.map((sess) => {
    const attendees = sess.sessionEntries.map((e) => ({
      id: e.student.id,
      name: e.student.name,
      rollNo: e.student.rollNo,
      email: e.student.email,
      joinedAt: e.joinedAt,
      tabSwitchCount: e.tabSwitchCount,
      isLocked: e.isLocked,
    }));

    const codeWriters = Array.from(new Set(sess.attempts.map((a) => a.studentId)));
    const submissionMap = new Map(sess.submissions.map((s) => [s.studentId, s]));

    const studentDetails = attendees.map((att) => {
      const studentAttempts = sess.attempts.filter((a) => a.studentId === att.id);
      const sub = submissionMap.get(att.id);
      const hasPassed = studentAttempts.some((a) => a.status === 'PASSED');

      return {
        ...att,
        wroteCode: studentAttempts.length > 0,
        attemptCount: studentAttempts.length,
        hasPassed,
        hasSubmitted: !!sub,
        score: sub?.totalScore ?? (hasPassed ? 10 : (studentAttempts.length > 0 ? 5 : 0)),
        submittedAt: sub?.submittedAt || null,
      };
    });

    return {
      id: sess.id,
      subjectCode: sess.subject.code,
      subjectName: sess.subject.name,
      experimentTitle: sess.experiment.title,
      experimentNo: sess.experiment.experimentNo,
      facultyName: sess.faculty.name,
      facultyEmail: sess.faculty.email,
      batchName: sess.batch?.name || 'All Batches',
      divisionName: sess.batch?.division?.name || null,
      studyYear: sess.batch?.division?.studyYear?.name || null,
      status: sess.status,
      startTime: sess.startTime,
      endTime: sess.endTime,
      isLive: sess.status === 'ACTIVE',
      totalPresent: attendees.length,
      totalCodeWriters: codeWriters.length,
      totalSubmissions: sess.submissions.length,
      totalAttempts: sess.attempts.length,
      students: studentDetails,
    };
  });

    return NextResponse.json({
      role: 'ADMIN',
      stats: {
        totalStudents,
        totalFaculty,
        totalSubjects,
        totalSessions,
        totalSubmissions,
        totalAttempts,
        totalAttendances: allSessions.reduce((acc, s) => acc + s.sessionEntries.length, 0),
        activeSessions: allSessions.filter((s) => s.status === 'ACTIVE').length,
      },
      sessions: sessionsTelemetry,
    });
  } catch (error) {
    return handleApiError(error, 'GET /api/analytics');
  }
}
