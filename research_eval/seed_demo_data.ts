/**
 * research_eval/seed_demo_data.ts
 * SAFETY RULE S3: DO NOT RUN WITHOUT EXPLICIT USER APPROVAL.
 * All demo entities use the strict prefix 'research_eval_' to guarantee easy isolation and safe cleanup.
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export async function seedDemoData() {
  console.log('Seeding research evaluation demo data (Prefix: research_eval_)...');

  // 1. Academic Session & Department
  const session = await prisma.academicSession.create({
    data: {
      yearRange: 'research_eval_2026-2027',
      isCurrent: false,
    },
  });

  const dept = await prisma.department.create({
    data: {
      code: 'research_eval_CSE',
      name: 'research_eval_Computer Science',
    },
  });

  const year = await prisma.studyYear.create({
    data: {
      name: 'research_eval_TY',
      academicSessionId: session.id,
      departmentId: dept.id,
    },
  });

  const div = await prisma.division.create({
    data: {
      name: 'research_eval_DivA',
      studyYearId: year.id,
    },
  });

  const batch = await prisma.batch.create({
    data: {
      name: 'research_eval_Batch1',
      divisionId: div.id,
    },
  });

  // 2. Users (1 Faculty, 5 Students)
  const passwordHash = await bcrypt.hash('research_eval_pass123', 10);

  const faculty = await prisma.user.create({
    data: {
      email: 'research_eval_faculty@docs.edu',
      passwordHash,
      role: 'FACULTY',
      name: 'research_eval_Dr. Evaluator',
      departmentId: dept.id,
    },
  });

  const students = [];
  for (let i = 1; i <= 5; i++) {
    const student = await prisma.user.create({
      data: {
        email: `research_eval_student${i}@docs.edu`,
        passwordHash,
        role: 'STUDENT',
        name: `research_eval_Student_${i}`,
        rollNo: `RE_DS0${i}`,
        departmentId: dept.id,
        batchId: batch.id,
      },
    });
    students.push(student);
  }

  // 3. Subject & Rubric
  const rubric = await prisma.rubric.create({
    data: {
      title: 'research_eval_Evaluation_Rubric',
      maxMarks: 10,
      criteriaJson: JSON.stringify([
        { category: 'Logic', marks: 5 },
        { category: 'TestCases', marks: 3 },
        { category: 'Viva', marks: 2 },
      ]),
    },
  });

  const subject = await prisma.subject.create({
    data: {
      code: 'research_eval_CS101',
      name: 'research_eval_Data_Structures',
      departmentId: dept.id,
      studyYearId: year.id,
      rubricId: rubric.id,
    },
  });

  await prisma.subjectFacultyBatch.create({
    data: {
      subjectId: subject.id,
      facultyId: faculty.id,
      batchId: batch.id,
    },
  });

  // 4. Two Experiments & 3 Questions with Public and Hidden Test Cases
  const exp1 = await prisma.experiment.create({
    data: {
      subjectId: subject.id,
      experimentNo: 101,
      title: 'research_eval_Exp1_Array_Operations',
      description: 'research_eval_Array accumulation and traversal',
    },
  });

  const exp2 = await prisma.experiment.create({
    data: {
      subjectId: subject.id,
      experimentNo: 102,
      title: 'research_eval_Exp2_String_Manipulation',
      description: 'research_eval_String processing algorithms',
    },
  });

  const q1 = await prisma.practicalQuestion.create({
    data: {
      experimentId: exp1.id,
      title: 'research_eval_Q1_Array_Sum',
      description: 'Calculate the sum of an array',
      difficulty: 'EASY',
      marks: 10,
      allowedLanguagesJson: JSON.stringify(['c', 'cpp', 'python']),
      defaultCodeJson: JSON.stringify({ python: '# starter code' }),
      testCases: {
        create: [
          { input: '3\\n1 2 3', expectedOutput: '6', isHidden: false },
          { input: '4\\n10 20 30 40', expectedOutput: '100', isHidden: true },
        ],
      },
    },
  });

  const q2 = await prisma.practicalQuestion.create({
    data: {
      experimentId: exp1.id,
      title: 'research_eval_Q2_Max_Element',
      description: 'Find maximum element in array',
      difficulty: 'MEDIUM',
      marks: 10,
      allowedLanguagesJson: JSON.stringify(['c', 'cpp', 'python']),
      defaultCodeJson: JSON.stringify({ python: '# starter code' }),
      testCases: {
        create: [
          { input: '3\\n5 9 2', expectedOutput: '9', isHidden: false },
          { input: '4\\n-10 -5 -20 -1', expectedOutput: '-1', isHidden: true },
        ],
      },
    },
  });

  const q3 = await prisma.practicalQuestion.create({
    data: {
      experimentId: exp2.id,
      title: 'research_eval_Q3_Vowel_Count',
      description: 'Count vowels in given string',
      difficulty: 'EASY',
      marks: 10,
      allowedLanguagesJson: JSON.stringify(['c', 'cpp', 'python']),
      defaultCodeJson: JSON.stringify({ python: '# starter code' }),
      testCases: {
        create: [
          { input: 'hello', expectedOutput: '2', isHidden: false },
          { input: 'academic evaluation', expectedOutput: '9', isHidden: true },
        ],
      },
    },
  });

  // 5. Live Practical Session
  const sessionActive = await prisma.practicalSession.create({
    data: {
      subjectId: subject.id,
      experimentId: exp1.id,
      batchId: batch.id,
      facultyId: faculty.id,
      startTime: new Date(),
      endTime: new Date(Date.now() + 7200000), // 2 hours
      status: 'ACTIVE',
    },
  });

  // 6. Five Student Submissions (Including two highly similar submissions S1 and S2)
  const codeSub1 = `n = int(input())\\narr = list(map(int, input().split()))\\nprint(sum(arr))`;
  const codeSub2 = `size = int(input())\\nnumbers = list(map(int, input().split()))\\nprint(sum(numbers))`; // Similar
  const codeSub3 = `import functools\\nn = int(input())\\nlst = [int(x) for x in input().split()]\\nprint(functools.reduce(lambda a,b: a+b, lst, 0))`;
  const codeSub4 = `n = int(input())\\na = list(map(int, input().split()))\\nt = 0\\nfor x in a: t += x\\nprint(t)`;
  const codeSub5 = `def f():\\n    n = int(input())\\n    print(sum(map(int, input().split())))\\nf()`;

  const codes = [codeSub1, codeSub2, codeSub3, codeSub4, codeSub5];

  for (let i = 0; i < 5; i++) {
    const student = students[i];
    const code = codes[i];

    // Session entry
    await prisma.sessionEntry.create({
      data: {
        sessionId: sessionActive.id,
        studentId: student.id,
        joinedAt: new Date(),
        lastActiveAt: new Date(),
        tabSwitchCount: i === 4 ? 3 : i, // Student 5 has 3 tab switches (locked)
        isLocked: i === 4,
      },
    });

    // Attempt
    const attempt = await prisma.attempt.create({
      data: {
        sessionId: sessionActive.id,
        studentId: student.id,
        questionId: q1.id,
        attemptNumber: 1,
        code,
        language: 'python',
        status: 'PASSED',
        executionTime: 45 + i * 5,
        memoryUsed: 22,
        score: 10,
        testResultsJson: JSON.stringify([
          { input: '3\\n1 2 3', expectedOutput: '6', actualOutput: '6', passed: true, isHidden: false },
          { input: '4\\n10 20 30 40', expectedOutput: '100', actualOutput: '100', passed: true, isHidden: true },
        ]),
      },
    });

    // Submission
    await prisma.submission.create({
      data: {
        id: `${sessionActive.id}_${student.id}_${q1.id}`,
        sessionId: sessionActive.id,
        studentId: student.id,
        questionId: q1.id,
        finalAttemptId: attempt.id,
        totalScore: 10,
        status: i === 0 ? 'PUBLISHED' : 'SUBMITTED',
      },
    });
  }

  console.log('Successfully prepared research evaluation demo data (Unexecuted pending approval).');
}
