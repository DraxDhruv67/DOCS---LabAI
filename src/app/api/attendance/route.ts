import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const subjectIdParam = searchParams.get('subjectId');

    // ==========================================
    // 1. ADMIN ATTENDANCE ANALYTICS
    // ==========================================
    if (user.role === 'ADMIN') {
      const totalSessions = await prisma.practicalSession.count({
        where: { status: { in: ['ACTIVE', 'COMPLETED'] } },
      });
      const totalAttendances = await prisma.sessionEntry.count();
      const totalStudents = await prisma.user.count({ where: { role: 'STUDENT' } });

      // Department-wise breakdown
      const departments = await prisma.department.findMany({
        include: {
          subjects: {
            include: {
              practicalSessions: {
                where: { status: { in: ['ACTIVE', 'COMPLETED'] } },
                include: {
                  _count: { select: { sessionEntries: true } },
                },
              },
            },
          },
          users: {
            where: { role: 'STUDENT' },
            select: { id: true },
          },
        },
      });

      const departmentBreakdown = departments.map((dept) => {
        let sessionsCount = 0;
        let attendanceCount = 0;
        dept.subjects.forEach((subj) => {
          subj.practicalSessions.forEach((sess) => {
            sessionsCount++;
            attendanceCount += sess._count.sessionEntries;
          });
        });

        const studentCount = dept.users.length;
        const potentialAttendances = sessionsCount * (studentCount || 1);
        const avgPercentage = potentialAttendances > 0 
          ? Math.min(100, Math.round((attendanceCount / potentialAttendances) * 100))
          : 0;

        return {
          id: dept.id,
          code: dept.code,
          name: dept.name,
          studentCount,
          sessionsCount,
          attendanceCount,
          avgPercentage,
        };
      });

      // Subject-wise summary
      const subjects = await prisma.subject.findMany({
        include: {
          department: { select: { code: true } },
          semester: { select: { name: true, number: true } },
          studyYear: { select: { name: true } },
          practicalSessions: {
            where: { status: { in: ['ACTIVE', 'COMPLETED'] } },
            include: {
              _count: { select: { sessionEntries: true } },
              batch: {
                include: {
                  _count: { select: { students: true } },
                },
              },
            },
          },
        },
      });

      const subjectBreakdown = subjects.map((subj) => {
        let totalSubjSessions = subj.practicalSessions.length;
        let totalSubjAttendances = 0;
        let totalExpected = 0;

        subj.practicalSessions.forEach((sess) => {
          totalSubjAttendances += sess._count.sessionEntries;
          totalExpected += sess.batch?._count?.students || 0;
        });

        const avgRate = totalExpected > 0 
          ? Math.min(100, Math.round((totalSubjAttendances / totalExpected) * 100))
          : 0;

        return {
          id: subj.id,
          code: subj.code,
          name: subj.name,
          deptCode: subj.department?.code || 'N/A',
          yearName: subj.studyYear?.name || '',
          semesterName: subj.semester?.name || (subj.semester?.number ? `Sem ${subj.semester.number}` : ''),
          sessionsCount: totalSubjSessions,
          attendancesCount: totalSubjAttendances,
          avgRate,
        };
      });

      // Overall institution attendance rate (across subjects with conducted sessions)
      const conductedSubjects = subjectBreakdown.filter((s) => s.sessionsCount > 0);
      const overallRate = conductedSubjects.length > 0
        ? Math.round(conductedSubjects.reduce((acc, s) => acc + s.avgRate, 0) / conductedSubjects.length)
        : 0;

      return NextResponse.json({
        role: 'ADMIN',
        summary: {
          totalSessions,
          totalAttendances,
          totalStudents,
          overallRate,
        },
        departmentBreakdown,
        subjectBreakdown,
      });
    }

    // ==========================================
    // 2. FACULTY ATTENDANCE INTELLIGENCE
    // ==========================================
    if (user.role === 'FACULTY') {
      // Find all allocations for this faculty
      const allocations = await prisma.subjectFacultyBatch.findMany({
        where: { facultyId: user.id },
        include: {
          subject: {
            include: {
              semester: true,
              studyYear: true,
              department: true,
            },
          },
          batch: {
            include: {
              division: true,
              students: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  rollNo: true,
                },
              },
            },
          },
        },
      });

      // Distinct subjects taught by this faculty
      const subjectMap = new Map<string, any>();
      allocations.forEach((alloc) => {
        if (!subjectMap.has(alloc.subjectId)) {
          subjectMap.set(alloc.subjectId, {
            id: alloc.subject.id,
            code: alloc.subject.code,
            name: alloc.subject.name,
            deptCode: alloc.subject.department?.code,
            semesterName: alloc.subject.semester?.name,
            batches: [],
          });
        }
        subjectMap.get(alloc.subjectId).batches.push({
          id: alloc.batch.id,
          name: alloc.batch.name,
          divisionName: alloc.batch.division?.name,
          studentCount: alloc.batch.students.length,
        });
      });

      const facultySubjects = Array.from(subjectMap.values());
      const activeSubjectId = subjectIdParam || facultySubjects[0]?.id;

      let studentRoster: any[] = [];
      let sessionsConducted: any[] = [];
      let totalSubjectSessions = 0;
      let defaultersCount = 0;
      let avgAttendanceRate = 0;

      if (activeSubjectId) {
        // Find all conducted practical sessions for this subject taught by this faculty (live or completed)
        sessionsConducted = await prisma.practicalSession.findMany({
          where: {
            subjectId: activeSubjectId,
            facultyId: user.id,
            status: { in: ['ACTIVE', 'COMPLETED'] },
          },
          include: {
            experiment: { select: { title: true, experimentNo: true } },
            batch: { select: { id: true, name: true, division: { select: { name: true } } } },
            sessionEntries: {
              select: {
                studentId: true,
                joinedAt: true,
              },
            },
          },
          orderBy: { startTime: 'desc' },
        });

        totalSubjectSessions = sessionsConducted.length;

        // Collect all students from batches allocated to this faculty for this subject
        const allocatedBatchesForSubj = allocations.filter((a) => a.subjectId === activeSubjectId);
        const studentMap = new Map<string, any>();

        allocatedBatchesForSubj.forEach((alloc) => {
          alloc.batch.students.forEach((student) => {
            if (!studentMap.has(student.id)) {
              studentMap.set(student.id, {
                id: student.id,
                name: student.name,
                email: student.email,
                rollNo: student.rollNo || 'N/A',
                batchId: alloc.batch.id,
                batchName: alloc.batch.name,
                divisionName: alloc.batch.division?.name || '',
                attendedCount: 0,
                totalEligibleSessions: 0,
                attendanceLog: [] as any[],
              });
            }
          });
        });

        // Compute attendance per student
        sessionsConducted.forEach((sess) => {
          const attendeeSet = new Set(sess.sessionEntries.map((e: any) => e.studentId));

          studentMap.forEach((st) => {
            // Check if this student's batch matches this session's batch
            if (st.batchId === sess.batchId) {
              st.totalEligibleSessions++;
              const isPresent = attendeeSet.has(st.id);
              if (isPresent) {
                st.attendedCount++;
              }
              const entry = sess.sessionEntries.find((e: any) => e.studentId === st.id);
              st.attendanceLog.push({
                sessionId: sess.id,
                experimentTitle: sess.experiment?.title || 'Experiment',
                experimentNo: sess.experiment?.experimentNo,
                date: sess.startTime,
                status: isPresent ? 'PRESENT' : 'ABSENT',
                joinedAt: entry?.joinedAt || null,
              });
            }
          });
        });

        studentRoster = Array.from(studentMap.values()).map((st) => {
          const percentage = st.totalEligibleSessions > 0
            ? Math.round((st.attendedCount / st.totalEligibleSessions) * 100)
            : 0;
          
          const isDefaulter = st.totalEligibleSessions > 0 && percentage < 75;
          if (isDefaulter) {
            defaultersCount++;
          }

          return {
            ...st,
            percentage,
            isDefaulter,
          };
        }).sort((a, b) => (a.rollNo || '').localeCompare(b.rollNo || ''));

        const eligibleStudents = studentRoster.filter((st) => st.totalEligibleSessions > 0);
        avgAttendanceRate = eligibleStudents.length > 0
          ? Math.round(eligibleStudents.reduce((acc, st) => acc + st.percentage, 0) / eligibleStudents.length)
          : 0;
      }

      return NextResponse.json({
        role: 'FACULTY',
        facultySubjects,
        activeSubjectId,
        stats: {
          totalSessions: totalSubjectSessions,
          totalStudents: studentRoster.length,
          avgAttendanceRate,
          defaultersCount,
        },
        studentRoster,
        sessionsConducted: sessionsConducted.map((s) => ({
          id: s.id,
          experimentTitle: s.experiment?.title || 'Experiment',
          batchName: `${s.batch?.division?.name || ''} - ${s.batch?.name || ''}`,
          startTime: s.startTime,
          status: s.status,
          attendeesCount: s.sessionEntries.length,
        })),
      });
    }

    // ==========================================
    // 3. STUDENT LAB ATTENDANCE (SUBJECT-WISE)
    // ==========================================
    if (user.role === 'STUDENT') {
      const student = await prisma.user.findUnique({
        where: { id: user.id },
        include: {
          batch: {
            include: {
              division: {
                include: {
                  studyYear: true,
                },
              },
            },
          },
        },
      });

      if (!student || !student.batchId) {
        console.log(`[ATTENDANCE_API] Student has no batch! user.id: ${user.id}, email: ${user.email}, batchId: ${student?.batchId}`);
        return NextResponse.json({
          role: 'STUDENT',
          subjects: [],
          overallPercentage: 0,
          message: 'Student is not currently assigned to any batch.',
        });
      }

      // Find subjects allocated to student's batch
      const batchAllocations = await prisma.subjectFacultyBatch.findMany({
        where: { batchId: student.batchId },
        include: {
          subject: {
            include: {
              semester: true,
              studyYear: true,
              department: true,
            },
          },
          faculty: {
            select: { name: true, email: true },
          },
        },
      });

      // Find all conducted practical sessions for this student's batch (status: ACTIVE or COMPLETED only)
      const batchSessions = await prisma.practicalSession.findMany({
        where: {
          batchId: student.batchId,
          status: { in: ['ACTIVE', 'COMPLETED'] },
        },
        include: {
          subject: true,
          experiment: true,
          faculty: { select: { name: true } },
          sessionEntries: {
            where: { studentId: user.id },
          },
        },
        orderBy: { startTime: 'desc' },
      });

      // Aggregate attendance subject-wise
      const subjectMap = new Map<string, any>();

      batchAllocations.forEach((alloc) => {
        if (!subjectMap.has(alloc.subjectId)) {
          subjectMap.set(alloc.subjectId, {
            id: alloc.subject.id,
            code: alloc.subject.code,
            name: alloc.subject.name,
            facultyName: alloc.faculty.name,
            departmentCode: alloc.subject.department?.code,
            semesterName: alloc.subject.semester?.name,
            totalLabs: 0,
            attendedLabs: 0,
            sessions: [] as any[],
          });
        }
      });

      batchSessions.forEach((sess) => {
        let subj = subjectMap.get(sess.subjectId);
        if (!subj) {
          subj = {
            id: sess.subject.id,
            code: sess.subject.code,
            name: sess.subject.name,
            facultyName: sess.faculty.name,
            departmentCode: '',
            semesterName: '',
            totalLabs: 0,
            attendedLabs: 0,
            sessions: [],
          };
          subjectMap.set(sess.subjectId, subj);
        }

        subj.totalLabs++;
        const isPresent = sess.sessionEntries.length > 0;
        if (isPresent) {
          subj.attendedLabs++;
        }

        subj.sessions.push({
          sessionId: sess.id,
          experimentNo: sess.experiment?.experimentNo,
          experimentTitle: sess.experiment?.title || 'Experiment',
          date: sess.startTime,
          status: isPresent ? 'PRESENT' : 'ABSENT',
          joinedAt: isPresent ? sess.sessionEntries[0].joinedAt : null,
        });
      });

      let totalConductedLabs = 0;
      let totalAttendedLabs = 0;

      const subjectsData = Array.from(subjectMap.values()).map((subj) => {
        totalConductedLabs += subj.totalLabs;
        totalAttendedLabs += subj.attendedLabs;

        const percentage = subj.totalLabs > 0
          ? Math.round((subj.attendedLabs / subj.totalLabs) * 100)
          : 0;
        const isEligible = subj.totalLabs > 0 ? percentage >= 75 : null;

        return {
          ...subj,
          percentage,
          isEligible,
        };
      });

      const overallPercentage = totalConductedLabs > 0
        ? Math.round((totalAttendedLabs / totalConductedLabs) * 100)
        : 0;

      console.log(`[ATTENDANCE_API] Student: ${student?.name} (${user.email}), BatchId: ${student?.batchId}, Allocations: ${batchAllocations.length}, Sessions: ${batchSessions.length}, totalConducted: ${totalConductedLabs}, overallPct: ${overallPercentage}`);

      return NextResponse.json({
        role: 'STUDENT',
        overallPercentage,
        totalConductedLabs,
        totalAttendedLabs,
        subjects: subjectsData,
      });
    }

    return NextResponse.json({ error: 'Invalid user role' }, { status: 400 });
  } catch (error) {
    console.error('Attendance API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch attendance data' }, { status: 500 });
  }
}
