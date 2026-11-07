import { prisma } from '../src/lib/prisma';
import { signJwtToken, UserSession } from '../src/lib/auth';

async function main() {
  const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  const faculty = await prisma.user.findFirst({ where: { role: 'FACULTY' } });
  const student = await prisma.user.findFirst({ where: { role: 'STUDENT' } });

  console.log('Admin:', admin?.email, 'ID:', admin?.id);
  console.log('Faculty:', faculty?.email, 'ID:', faculty?.id);
  console.log('Student:', student?.email, 'ID:', student?.id);

  if (admin && faculty && student) {
    const adminToken = signJwtToken({
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: 'ADMIN',
    });
    const facultyToken = signJwtToken({
      id: faculty.id,
      email: faculty.email,
      name: faculty.name,
      role: 'FACULTY',
    });
    const studentToken = signJwtToken({
      id: student.id,
      email: student.email,
      name: student.name,
      role: 'STUDENT',
      batchId: student.batchId,
    });

    console.log('Tokens successfully generated for test!');
    return { adminToken, facultyToken, studentToken };
  }
}

main();
