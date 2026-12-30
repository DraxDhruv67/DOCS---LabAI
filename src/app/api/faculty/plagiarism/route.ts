import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { detectAICode } from '@/lib/aiDetector';
import { rateLimit } from '@/lib/rateLimit';
import { handleApiError } from '@/lib/apiError';

function formatDuration(ms: number): string {
  if (!ms || ms < 0) return '0s';
  const totalSecs = Math.floor(ms / 1000);
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

function tokenizeCode(code: string): Set<string> {
  // Strip comments, whitespace, and variable names for structural token comparison
  const sanitized = code
    .replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '')
    .replace(/#.*/g, '')
    .replace(/\b(int|float|double|char|var|let|const|def|function|return|if|else|for|while|import|include)\b/g, 'TOK_KEY')
    .replace(/[a-zA-Z_][a-zA-Z0-9_]*/g, 'VAR')
    .replace(/\s+/g, '');

  // Generate k-grams (k=4)
  const tokens = new Set<string>();
  const k = 4;
  for (let i = 0; i <= sanitized.length - k; i++) {
    tokens.add(sanitized.substring(i, i + k));
  }
  return tokens;
}

function computeJaccardSimilarity(code1: string, code2: string): number {
  const set1 = tokenizeCode(code1);
  const set2 = tokenizeCode(code2);

  if (set1.size === 0 || set2.size === 0) return 0;

  const intersection = new Set([...set1].filter((x) => set2.has(x)));
  const union = new Set([...set1, ...set2]);

  return Math.round((intersection.size / union.size) * 100);
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'FACULTY') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const limitStatus = rateLimit(`plag_${user.id}`, 10, 60000);
    if (!limitStatus.success) {
      return NextResponse.json({ error: 'Too many plagiarism scans. Please wait a minute.' }, { status: 429 });
    }

    const { sessionId } = await request.json();

  if (!sessionId) {
    return NextResponse.json({ error: 'Session ID is required' }, { status: 400 });
  }

  // Fetch all attempts/submissions for this practical session with student info
  const submissions = await prisma.submission.findMany({
    where: { sessionId },
    include: {
      student: { select: { id: true, name: true, rollNo: true } },
      finalAttempt: true,
      question: { select: { title: true } },
    },
  });

  // Fetch session entries to accurately calculate time taken in lab
  const sessionEntries = await prisma.sessionEntry.findMany({
    where: { sessionId },
    select: { studentId: true, joinedAt: true },
  });

  const entryMap = new Map<string, Date>();
  for (const entry of sessionEntries) {
    entryMap.set(entry.studentId, new Date(entry.joinedAt));
  }

  // 1. AI-CHECK ANALYSIS FOR EACH SUBMISSION
  const aiAnalysis = await Promise.all(
    submissions.map(async (sub) => {
      const code = sub.finalAttempt?.code || '';
      const language = sub.finalAttempt?.language || 'text';
      const aiResult = await detectAICode(code, language);

      const joinedAt = entryMap.get(sub.studentId);
      const submittedAt = new Date(sub.submittedAt);
      let timeTaken = 'N/A';
      let timeTakenMs = 0;
      if (joinedAt) {
        timeTakenMs = Math.max(0, submittedAt.getTime() - joinedAt.getTime());
        timeTaken = formatDuration(timeTakenMs);
      }

      return {
        submissionId: sub.id,
        studentId: sub.student.id,
        studentName: sub.student.name,
        rollNo: sub.student.rollNo || 'N/A',
        questionTitle: sub.question.title,
        code,
        language,
        executionTime: sub.finalAttempt?.executionTime || null,
        submittedAt: sub.submittedAt,
        timeTaken,
        score: sub.totalScore,
        aiLikelihood: aiResult.aiLikelihood,
        riskLevel: aiResult.riskLevel,
        indicators: aiResult.indicators,
        verdict: aiResult.verdict,
      };
    })
  );

  // 2. PAIRWISE PEER PLAGIARISM CHECK
  const pairs: Array<{
    student1: string;
    student2: string;
    code1: string;
    code2: string;
    language: string;
    questionTitle: string;
    similarity: number;
  }> = [];

  const maxScoreBySubmission = new Map<string, number>();

  for (let i = 0; i < submissions.length; i++) {
    for (let j = i + 1; j < submissions.length; j++) {
      const sub1 = submissions[i];
      const sub2 = submissions[j];

      if (sub1.finalAttempt && sub2.finalAttempt && sub1.questionId === sub2.questionId) {
        const similarity = computeJaccardSimilarity(sub1.finalAttempt.code, sub2.finalAttempt.code);

        pairs.push({
          student1: `${sub1.student.name} (${sub1.student.rollNo || 'N/A'})`,
          student2: `${sub2.student.name} (${sub2.student.rollNo || 'N/A'})`,
          code1: sub1.finalAttempt.code,
          code2: sub2.finalAttempt.code,
          language: sub1.finalAttempt.language,
          questionTitle: sub1.question.title,
          similarity,
        });

        maxScoreBySubmission.set(sub1.id, Math.max(maxScoreBySubmission.get(sub1.id) ?? sub1.plagiarismScore ?? 0, similarity));
        maxScoreBySubmission.set(sub2.id, Math.max(maxScoreBySubmission.get(sub2.id) ?? sub2.plagiarismScore ?? 0, similarity));
      }
    }
  }

  // Batch persist highest plagiarism score once per submission instead of O(N^2) queries inside loop
  const updatesToRun = submissions
    .filter((sub) => {
      const nextScore = maxScoreBySubmission.get(sub.id);
      return nextScore !== undefined && nextScore > (sub.plagiarismScore ?? -1);
    })
    .map((sub) =>
      prisma.submission.update({
        where: { id: sub.id },
        data: { plagiarismScore: maxScoreBySubmission.get(sub.id)! },
      })
    );

  if (updatesToRun.length > 0) {
    await prisma.$transaction(updatesToRun);
  }

  pairs.sort((a, b) => b.similarity - a.similarity);
  aiAnalysis.sort((a, b) => b.aiLikelihood - a.aiLikelihood);

    return NextResponse.json({
      message: submissions.length < 2
        ? 'AI Code evaluation complete. (Peer similarity requires at least 2 submissions).'
        : 'Plagiarism & AI Analysis complete',
      scannedSubmissionsCount: submissions.length,
      pairs,
      aiAnalysis,
    });
  } catch (error) {
    return handleApiError(error, 'POST /api/faculty/plagiarism');
  }
}
