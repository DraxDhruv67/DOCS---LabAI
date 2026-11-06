import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { prisma } from '../src/lib/prisma';
import { signJwtToken } from '../src/lib/auth';

const OUTPUT_DIR = path.join(process.cwd(), 'screenshots');

async function main() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const adminUser = await prisma.user.findFirst({ where: { role: 'ADMIN' }, include: { department: true } });
  const facultyUser = await prisma.user.findFirst({ where: { role: 'FACULTY' }, include: { department: true } });
  const studentUser = await prisma.user.findFirst({ where: { role: 'STUDENT' }, include: { department: true, batch: { include: { division: true } } } });

  const adminToken = adminUser ? signJwtToken({ id: adminUser.id, email: adminUser.email, name: adminUser.name, role: 'ADMIN' }) : '';
  const facultyToken = facultyUser ? signJwtToken({ id: facultyUser.id, email: facultyUser.email, name: facultyUser.name, role: 'FACULTY' }) : '';
  const studentToken = studentUser ? signJwtToken({ id: studentUser.id, email: studentUser.email, name: studentUser.name, role: 'STUDENT', batchId: studentUser.batchId }) : '';

  const browser = await chromium.launch({ channel: 'msedge', headless: true });

  // 1. Admin Panel & System Analytics
  {
    console.log('Capturing Admin Panel...');
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addCookies([
      { name: 'docs_token', value: adminToken, domain: 'localhost', path: '/' },
      { name: 'token', value: adminToken, domain: 'localhost', path: '/' },
    ]);
    const page = await context.newPage();
    await page.goto('http://localhost:3000/admin/dashboard', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(OUTPUT_DIR, 'Admin.png') });
    console.log('Saved Admin.png');

    // Click System Analytics tab
    const analyticsTab = page.locator('aside nav button', { hasText: 'System Analytics' });
    if (await analyticsTab.isVisible()) {
      await analyticsTab.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: path.join(OUTPUT_DIR, 'Analytics.png') });
      console.log('Saved Analytics.png');
    }
    await context.close();
  }

  // 2. Faculty Panel & Plagiarism & AI Audit
  {
    console.log('Capturing Faculty Panel...');
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addCookies([
      { name: 'docs_token', value: facultyToken, domain: 'localhost', path: '/' },
      { name: 'token', value: facultyToken, domain: 'localhost', path: '/' },
    ]);
    const page = await context.newPage();
    await page.goto('http://localhost:3000/faculty/dashboard', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(OUTPUT_DIR, 'Faculty.png') });
    console.log('Saved Faculty.png');

    // Click Plagiarism tab
    const plagTab = page.locator('aside nav button', { hasText: 'Plagiarism' });
    if (await plagTab.isVisible()) {
      await plagTab.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: path.join(OUTPUT_DIR, 'PlagiarismReport.png') });
      console.log('Saved PlagiarismReport.png');
    }
    await context.close();
  }

  // 3. Student Panel, Code Editor, Result Screen, AI Feedback
  {
    console.log('Capturing Student Panel...');
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addCookies([
      { name: 'docs_token', value: studentToken, domain: 'localhost', path: '/' },
      { name: 'token', value: studentToken, domain: 'localhost', path: '/' },
    ]);
    const page = await context.newPage();
    await page.goto('http://localhost:3000/student/dashboard', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: path.join(OUTPUT_DIR, 'Student.png') });
    console.log('Saved Student.png');

    // Click Course Experiments tab
    const expTab = page.locator('aside nav button', { hasText: 'Course Experiments' });
    if (await expTab.isVisible()) {
      await expTab.click();
      await page.waitForTimeout(1500);

      // Open Practical
      const openBtn = page.locator('button:has-text("Open Practical")').first();
      if (await openBtn.isVisible()) {
        await openBtn.click();
        await page.waitForTimeout(3000);
        await page.screenshot({ path: path.join(OUTPUT_DIR, 'CodeEditor.png') });
        console.log('Saved CodeEditor.png');

        // Click Run Code
        const runBtn = page.locator('button:has-text("Run Code")').first();
        if (await runBtn.isVisible()) {
          await runBtn.click();
          await page.waitForTimeout(5000);
          await page.screenshot({ path: path.join(OUTPUT_DIR, 'ResultScreen.png') });
          console.log('Saved ResultScreen.png');
        }

        // Return to dashboard
        await page.goto('http://localhost:3000/student/dashboard', { waitUntil: 'networkidle' });
        await page.waitForTimeout(1000);
      }
    }

    // Click DOCS AI Assistant tab
    const aiTab = page.locator('aside nav button', { hasText: 'DOCS AI Assistant' });
    if (await aiTab.isVisible()) {
      await aiTab.click();
      await page.waitForTimeout(1500);
      await page.screenshot({ path: path.join(OUTPUT_DIR, 'AIFeedback.png') });
      console.log('Saved AIFeedback.png');
    }

    await context.close();
  }

  await browser.close();
  console.log('All screenshots captured successfully!');
}

main().catch(console.error);
