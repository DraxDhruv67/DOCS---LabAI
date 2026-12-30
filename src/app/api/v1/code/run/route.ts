import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { LocalExecutionEngine, ExecutionJob, Language } from '@/lib/execution-engine';
import { getCurrentUser } from '@/lib/auth';
import { rateLimit } from '@/lib/rateLimit';

const engine = new LocalExecutionEngine();
const ALLOWED_LANGUAGES = new Set<string>(['c', 'cpp', 'java', 'python', 'r']);

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const limitStatus = rateLimit(`exec_v1_${user.id}`, 10, 60000);
    if (!limitStatus.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait before running code again.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { language, sourceCode, input, timeoutMs } = body;

    if (!language || !sourceCode || typeof language !== 'string' || typeof sourceCode !== 'string') {
      return NextResponse.json(
        { error: 'Language and sourceCode are required.' },
        { status: 400 }
      );
    }

    const normalizedLang = language.toLowerCase().trim();
    if (!ALLOWED_LANGUAGES.has(normalizedLang)) {
      return NextResponse.json(
        { error: `Unsupported language: ${language}` },
        { status: 400 }
      );
    }

    const clampedTimeout = Math.min(Math.max(Number(timeoutMs) || 5000, 500), 5000);

    const job: ExecutionJob = {
      id: crypto.randomUUID(),
      language: normalizedLang as Language,
      sourceCode,
      input: typeof input === 'string' ? input : '',
      timeoutMs: clampedTimeout,
    };

    const result = await engine.execute(job);

    return NextResponse.json({ result });
  } catch (error: any) {
    console.error('Execution Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error during execution' },
      { status: 500 }
    );
  }
}
