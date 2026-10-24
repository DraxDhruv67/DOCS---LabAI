import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const adminUser = await getCurrentUser();
    if (!adminUser || adminUser.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized. Admin privileges required.' }, { status: 401 });
    }

    const { id } = await params;
    const { name, email, password, role, rollNo, employeeId, departmentId, batchId } = await request.json();

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Verify email conflict if changing email
    if (email && email.trim().toLowerCase() !== existing.email.toLowerCase()) {
      const conflict = await prisma.user.findUnique({
        where: { email: email.trim().toLowerCase() },
      });
      if (conflict) {
        return NextResponse.json({ error: 'Email address is already in use by another user.' }, { status: 400 });
      }
    }

    // Verify batch existence if provided
    if (batchId) {
      const batchExists = await prisma.batch.findUnique({ where: { id: batchId } });
      if (!batchExists) {
        return NextResponse.json({ error: 'Selected batch not found.' }, { status: 400 });
      }
    }

    const updateData: any = {};
    if (name) updateData.name = name.trim();
    if (email) updateData.email = email.trim().toLowerCase();
    if (role) updateData.role = role.toUpperCase();
    if (rollNo !== undefined) updateData.rollNo = rollNo ? rollNo.trim() : null;
    if (employeeId !== undefined) updateData.employeeId = employeeId ? employeeId.trim() : null;
    if (departmentId !== undefined) updateData.departmentId = departmentId || null;
    if (batchId !== undefined) updateData.batchId = batchId || null;

    if (password && password.trim() !== '') {
      updateData.passwordHash = await bcrypt.hash(password.trim(), 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        rollNo: true,
        employeeId: true,
        departmentId: true,
        batchId: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ user: updatedUser });
  } catch (error: any) {
    console.error('Error updating user:', error);
    return NextResponse.json({ error: error.message || 'Failed to update user' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const adminUser = await getCurrentUser();
  if (!adminUser || adminUser.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  await prisma.user.delete({ where: { id } });

  return NextResponse.json({ message: 'User deleted successfully' });
}
