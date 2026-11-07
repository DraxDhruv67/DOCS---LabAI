import http from 'http';
import { prisma } from '../src/lib/prisma';
import { signJwtToken } from '../src/lib/auth';
import fs from 'fs';
import path from 'path';

function makeRequest(pathName: string, cookieToken?: string): Promise<{ status: number; durationMs: number }> {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const headers: Record<string, string> = {};
    if (cookieToken) {
      headers['Cookie'] = `docs_token=${cookieToken}`;
    }

    const req = http.get(
      {
        hostname: 'localhost',
        port: 3000,
        path: pathName,
        headers,
      },
      (res) => {
        res.on('data', () => {});
        res.on('end', () => {
          resolve({ status: res.statusCode || 0, durationMs: Date.now() - start });
        });
      }
    );

    req.on('error', (err) => {
      reject(err);
    });

    req.end();
  });
}

async function main() {
  console.log('Preparing tokens for Task T5 Response Time Benchmark...');

  const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  const faculty = await prisma.user.findFirst({ where: { role: 'FACULTY' } });
  const student = await prisma.user.findFirst({ where: { role: 'STUDENT' } });

  const adminToken = admin ? signJwtToken({ id: admin.id, email: admin.email, name: admin.name, role: 'ADMIN' }) : '';
  const facultyToken = faculty ? signJwtToken({ id: faculty.id, email: faculty.email, name: faculty.name, role: 'FACULTY' }) : '';
  const studentToken = student ? signJwtToken({ id: student.id, email: student.email, name: student.name, role: 'STUDENT', batchId: student.batchId }) : '';

  const targets = [
    { name: '1. Login Page (GET /login)', path: '/login', token: undefined },
    { name: '2. Student Sessions List (GET /api/student/sessions)', path: '/api/student/sessions', token: studentToken },
    { name: '3. Faculty Experiments List (GET /api/faculty/experiments)', path: '/api/faculty/experiments', token: facultyToken },
    { name: '4. System Analytics (GET /api/analytics)', path: '/api/analytics', token: adminToken },
    { name: '5. Student Attempts Endpoint (GET /api/student/attempts)', path: '/api/student/attempts', token: studentToken },
  ];

  const results: Record<string, any> = {};

  for (const t of targets) {
    console.log(`\nBenchmarking: ${t.name} (20 requests)...`);
    const latencies: number[] = [];

    // Warmup request
    try {
      await makeRequest(t.path, t.token);
    } catch (e) {}

    for (let i = 1; i <= 20; i++) {
      const res = await makeRequest(t.path, t.token);
      latencies.push(res.durationMs);
      process.stdout.write(`${res.durationMs}ms (HTTP ${res.status}) `);
      if (i % 5 === 0) console.log();
    }

    const min = Math.min(...latencies);
    const max = Math.max(...latencies);
    const mean = Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length);

    results[t.name] = {
      path: t.path,
      minMs: min,
      meanMs: mean,
      maxMs: max,
      samples: latencies,
    };
  }

  const outData = {
    serverMode: 'development (Next.js 15.1.7 dev server via npm run dev)',
    results,
  };

  const outPath = path.join(process.cwd(), 'research_eval', 't5_response_times.json');
  fs.writeFileSync(outPath, JSON.stringify(outData, null, 2));
  console.log(`\nTask T5 completed! Results saved to ${outPath}`);
}

main();
