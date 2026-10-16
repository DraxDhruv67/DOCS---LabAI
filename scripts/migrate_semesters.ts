import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Migrating academic hierarchy to Hybrid Year & Semester model...');

  // Ensure current session
  const currentSession = await prisma.academicSession.findFirst({ where: { isCurrent: true } });
  if (!currentSession) {
    const s2026 = await prisma.academicSession.findFirst({ where: { yearRange: '2026-2027' } });
    if (s2026) {
      await prisma.academicSession.update({ where: { id: s2026.id }, data: { isCurrent: true } });
      console.log('Set 2026-2027 as current session');
    }
  }

  // Get all StudyYears
  const studyYears = await prisma.studyYear.findMany({
    include: {
      semesters: true,
      divisions: true,
      subjects: true,
    },
  });

  const yearSemesterMap: Record<string, { num: number; name: string }[]> = {
    FY: [
      { num: 1, name: 'Semester 1' },
      { num: 2, name: 'Semester 2' },
    ],
    SY: [
      { num: 3, name: 'Semester 3' },
      { num: 4, name: 'Semester 4' },
    ],
    TY: [
      { num: 5, name: 'Semester 5' },
      { num: 6, name: 'Semester 6' },
    ],
    'Final Year': [
      { num: 7, name: 'Semester 7' },
      { num: 8, name: 'Semester 8' },
    ],
  };

  for (const sy of studyYears) {
    const standardSemesters = yearSemesterMap[sy.name] || [
      { num: 1, name: 'Semester 1' },
      { num: 2, name: 'Semester 2' },
    ];

    for (const semDef of standardSemesters) {
      let sem = sy.semesters.find((s) => s.number === semDef.num);
      if (!sem) {
        sem = await prisma.semester.create({
          data: {
            number: semDef.num,
            name: semDef.name,
            studyYearId: sy.id,
          },
        });
        console.log(`Created ${semDef.name} for StudyYear ${sy.name} (${sy.id})`);
      }
    }

    // Refresh semesters
    const updatedSemesters = await prisma.semester.findMany({
      where: { studyYearId: sy.id },
      orderBy: { number: 'asc' },
    });

    const defaultSem = updatedSemesters[0];
    if (defaultSem) {
      // Connect divisions without semesterId
      for (const div of sy.divisions) {
        if (!div.semesterId) {
          await prisma.division.update({
            where: { id: div.id },
            data: { semesterId: defaultSem.id },
          });
          console.log(`Linked division ${div.name} to ${defaultSem.name}`);
        }
      }

      // Connect subjects without semesterId
      for (const subj of sy.subjects) {
        if (!subj.semesterId) {
          await prisma.subject.update({
            where: { id: subj.id },
            data: { semesterId: defaultSem.id },
          });
          console.log(`Linked subject ${subj.name} to ${defaultSem.name}`);
        }
      }
    }
  }

  console.log('Hybrid Year & Semester migration completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during migration:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
