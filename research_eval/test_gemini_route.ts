import http from 'http';
import { prisma } from '../src/lib/prisma';
import { signJwtToken } from '../src/lib/auth';

async function main() {
  const student = await prisma.user.findFirst({ where: { role: 'STUDENT' } });
  if (!student) {
    console.error('No student found');
    return;
  }
  const token = signJwtToken({ id: student.id, email: student.email, name: student.name, role: 'STUDENT' });

  const payload = JSON.stringify({
    prompt: 'Why does my code fail?',
    contextCode: 'def add(a, b):\n    return a - b\n# wrong output',
    subjectName: 'Object Oriented Programming',
  });

  const req = http.request(
    {
      hostname: 'localhost',
      port: 3000,
      path: '/api/ai/assistant',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
        'Cookie': `docs_token=${token}`,
      },
    },
    (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        console.log('HTTP Status:', res.statusCode);
        console.log('Response body:', data);
      });
    }
  );

  req.on('error', (e) => console.error(e));
  req.write(payload);
  req.end();
}

main();
