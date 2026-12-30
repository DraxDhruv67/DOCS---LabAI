import { NextResponse } from 'next/server';

/**
 * Standardized API error handler that prevents unhandled 500 crashes,
 * maps malformed JSON and common Prisma constraint errors to proper HTTP statuses,
 * and avoids leaking internal stack traces to clients.
 */
export function handleApiError(error: unknown, context: string) {
  console.error(`[API Error] ${context}:`, error);

  if (error instanceof SyntaxError) {
    return NextResponse.json({ error: 'Invalid JSON request payload' }, { status: 400 });
  }

  const errObj = error as { code?: string; message?: string };
  if (errObj?.code === 'P2002') {
    return NextResponse.json({ error: 'A record with these unique details already exists.' }, { status: 409 });
  }
  if (errObj?.code === 'P2025') {
    return NextResponse.json({ error: 'Requested record was not found.' }, { status: 404 });
  }
  if (errObj?.code === 'P2003') {
    return NextResponse.json({ error: 'Invalid reference ID provided (foreign key constraint).' }, { status: 400 });
  }

  return NextResponse.json(
    { error: 'Internal server error' },
    { status: 500 }
  );
}
