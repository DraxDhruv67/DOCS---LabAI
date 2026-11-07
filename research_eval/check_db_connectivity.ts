import { prisma } from '../src/lib/prisma';

async function main() {
  try {
    console.log('Testing connection to PostgreSQL...');
    const result: any = await prisma.$queryRaw`SELECT 1 as connected, version();`;
    console.log('Connected! PostgreSQL version:', result[0]?.version);

    const counts = {
      user: await prisma.user.count(),
      academicSession: await prisma.academicSession.count(),
      department: await prisma.department.count(),
      studyYear: await prisma.studyYear.count(),
      semester: await prisma.semester.count(),
      division: await prisma.division.count(),
      batch: await prisma.batch.count(),
      subject: await prisma.subject.count(),
      subjectFacultyBatch: await prisma.subjectFacultyBatch.count(),
      rubric: await prisma.rubric.count(),
      experiment: await prisma.experiment.count(),
      practicalQuestion: await prisma.practicalQuestion.count(),
      testCase: await prisma.testCase.count(),
      practicalSession: await prisma.practicalSession.count(),
      sessionEntry: await prisma.sessionEntry.count(),
      attempt: await prisma.attempt.count(),
      submission: await prisma.submission.count(),
      assignment: await prisma.assignment.count(),
      assignmentSubmission: await prisma.assignmentSubmission.count(),
      resource: await prisma.resource.count(),
      timetableSlot: await prisma.timetableSlot.count(),
      notification: await prisma.notification.count(),
      auditLog: await prisma.auditLog.count(),
    };

    console.log('--- Database Row Counts ---');
    for (const [model, count] of Object.entries(counts)) {
      console.log(`${model}: ${count}`);
    }

    const roles = await prisma.user.groupBy({
      by: ['role'],
      _count: { id: true },
    });
    console.log('--- Users by Role ---');
    for (const r of roles) {
      console.log(`${r.role}: ${r._count.id}`);
    }

  } catch (err: any) {
    console.error('Database query error:', err.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
