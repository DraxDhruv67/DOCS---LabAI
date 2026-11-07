import http from 'http';
import { prisma } from '../src/lib/prisma';
import { signJwtToken } from '../src/lib/auth';

async function main() {
  const student = await prisma.user.findFirst({ where: { role: 'STUDENT' } });
  if (!student) {
    console.error('No student found');
    return;
  }

  // Find a question that has both public and hidden test cases
  const question = await prisma.practicalQuestion.findFirst({
    where: {
      testCases: {
        some: { isHidden: true },
      },
    },
    include: { testCases: true },
  });

  if (!question) {
    console.error('No question with hidden test cases found in DB');
    return;
  }

  // Find or use a session
  const session = await prisma.practicalSession.findFirst();
  if (!session) {
    console.error('No session found');
    return;
  }

  console.log(`Testing Question: "${question.title}" (ID: ${question.id})`);
  console.log(`Total TestCases: ${question.testCases.length} (Hidden count: ${question.testCases.filter(t => t.isHidden).length})`);

  const token = signJwtToken({
    id: student.id,
    email: student.email,
    name: student.name,
    role: 'STUDENT',
    batchId: student.batchId,
  });

  const payload = JSON.stringify({
    sessionId: session.id,
    questionId: question.id,
    code: '#include <stdio.h>\nint main() { return 0; }',
    language: 'c',
  });

  const req = http.request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/student/attempts',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
        'Cookie': `docs_token=${token}`,
      },
    },
    (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        console.log('HTTP Status:', res.statusCode);
        try {
          const json = JSON.parse(data);
          console.log('\n--- Full Response Payload (Redacted for Security) ---');
          const testResults = json.executionResult?.testResults || [];
          for (let i = 0; i < testResults.length; i++) {
            const tr = testResults[i];
            console.log(`Test Case ${i + 1} (isHidden: ${tr.isHidden}):`);
            if (tr.isHidden) {
              console.log(`  Input exposed: ${tr.input ? '[value shown: ' + tr.input.length + ' chars]' : 'None'}`);
              console.log(`  Expected output exposed: ${tr.expectedOutput ? '[value shown: ' + tr.expectedOutput.length + ' chars]' : 'None'}`);
              console.log(`  Actual output: ${tr.actualOutput ? '[value shown]' : 'None'}`);
            } else {
              console.log(`  Input: ${tr.input}`);
              console.log(`  Expected output: ${tr.expectedOutput}`);
            }
          }
          console.log('\nRaw response JSON keys:', Object.keys(json));
        } catch (e: any) {
          console.log('Raw text:', data);
        }
      });
    }
  );

  req.on('error', (e) => console.error(e));
  req.write(payload);
  req.end();
}

main();
