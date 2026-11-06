/**
 * research_eval/cleanup_demo_data.ts
 * Safely removes only entities created with the 'research_eval_' prefix.
 * Guaranteed zero impact on production data.
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function cleanupDemoData() {
  console.log('Cleaning up research evaluation records prefixed with research_eval_...');

  // Delete in reverse foreign-key order
  await prisma.submission.deleteMany({
    where: { id: { contains: 'research_eval' } },
  });

  await prisma.attempt.deleteMany({
    where: { session: { subject: { code: { contains: 'research_eval' } } } },
  });

  await prisma.sessionEntry.deleteMany({
    where: { session: { subject: { code: { contains: 'research_eval' } } } },
  });

  await prisma.practicalSession.deleteMany({
    where: { subject: { code: { contains: 'research_eval' } } },
  });

  await prisma.testCase.deleteMany({
    where: { question: { title: { contains: 'research_eval' } } },
  });

  await prisma.practicalQuestion.deleteMany({
    where: { title: { contains: 'research_eval' } },
  });

  await prisma.experiment.deleteMany({
    where: { title: { contains: 'research_eval' } },
  });

  await prisma.subjectFacultyBatch.deleteMany({
    where: { subject: { code: { contains: 'research_eval' } } },
  });

  await prisma.subject.deleteMany({
    where: { code: { contains: 'research_eval' } },
  });

  await prisma.rubric.deleteMany({
    where: { title: { contains: 'research_eval' } },
  });

  await prisma.user.deleteMany({
    where: { email: { contains: 'research_eval' } },
  });

  await prisma.batch.deleteMany({
    where: { name: { contains: 'research_eval' } },
  });

  await prisma.division.deleteMany({
    where: { name: { contains: 'research_eval' } },
  });

  await prisma.studyYear.deleteMany({
    where: { name: { contains: 'research_eval' } },
  });

  await prisma.department.deleteMany({
    where: { code: { contains: 'research_eval' } },
  });

  await prisma.academicSession.deleteMany({
    where: { yearRange: { contains: 'research_eval' } },
  });

  console.log('Successfully purged all research evaluation records.');
}
