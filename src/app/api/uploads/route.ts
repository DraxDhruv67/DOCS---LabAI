import { NextResponse } from 'next/server';
import path from 'path';
import { getCurrentUser } from '@/lib/auth';
import { uploadFile } from '@/lib/storage';
import { rateLimit } from '@/lib/rateLimit';

const ALLOWED_EXTENSIONS = new Set([
  '.pdf', '.png', '.jpg', '.jpeg', '.webp',
  '.txt', '.md', '.csv', '.xlsx', '.xls', '.doc', '.docx', '.ppt', '.pptx', '.zip',
  '.c', '.cpp', '.py', '.java', '.r', '.sql',
]);
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized file upload' }, { status: 401 });
  }

  const limitStatus = rateLimit(`upload_${user.id}`, 20, 60000);
  if (!limitStatus.success) {
    return NextResponse.json({ error: 'Too many file uploads. Please wait a minute.' }, { status: 429 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: `Unsupported file type (${ext || 'unknown'}). Allowed types include PDF, images, Office docs, ZIP, and source files.` },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'File exceeds maximum 25 MB limit' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const result = await uploadFile(buffer, file.name, file.type);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('File upload error:', error);
    return NextResponse.json({ error: 'File upload failed' }, { status: 500 });
  }
}
