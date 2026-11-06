import { chromium } from 'playwright';
import path from 'path';
import { prisma } from '../src/lib/prisma';
import { signJwtToken } from '../src/lib/auth';

const OUTPUT_DIR = path.join(process.cwd(), 'screenshots');

async function main() {
  const adminUser = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  const facultyUser = await prisma.user.findFirst({ where: { role: 'FACULTY' } });
  const studentUser = await prisma.user.findFirst({ where: { role: 'STUDENT' } });

  const adminToken = adminUser ? signJwtToken({ id: adminUser.id, email: adminUser.email, name: adminUser.name, role: 'ADMIN' }) : '';
  const facultyToken = facultyUser ? signJwtToken({ id: facultyUser.id, email: facultyUser.email, name: facultyUser.name, role: 'FACULTY' }) : '';
  const studentToken = studentUser ? signJwtToken({ id: studentUser.id, email: studentUser.email, name: studentUser.name, role: 'STUDENT', batchId: studentUser.batchId }) : '';

  const browser = await chromium.launch({ channel: 'msedge', headless: true });

  // 1. Admin System Analytics Screen
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addCookies([{ name: 'token', value: adminToken, domain: 'localhost', path: '/' }]);
    const page = await context.newPage();
    await page.goto('http://localhost:3000/admin/dashboard', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    const btn = page.locator('aside nav button:has-text("System Analytics")');
    if (await btn.isVisible()) {
      await btn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: path.join(OUTPUT_DIR, 'Analytics.png') });
      console.log('Saved Analytics.png');
    }
    await context.close();
  } catch (e) {
    console.error('Error capturing Analytics.png:', e);
  }

  // 2. Faculty Plagiarism & AI Audit Screen
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addCookies([{ name: 'token', value: facultyToken, domain: 'localhost', path: '/' }]);
    const page = await context.newPage();
    await page.goto('http://localhost:3000/faculty/dashboard', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    const btn = page.locator('aside nav button:has-text("Plagiarism")');
    if (await btn.isVisible()) {
      await btn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: path.join(OUTPUT_DIR, 'PlagiarismReport.png') });
      console.log('Saved PlagiarismReport.png');
    }
    await context.close();
  } catch (e) {
    console.error('Error capturing PlagiarismReport.png:', e);
  }

  // 3. Student AI Assistant, Code Editor & Result Screen
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addCookies([{ name: 'token', value: studentToken, domain: 'localhost', path: '/' }]);
    const page = await context.newPage();
    await page.goto('http://localhost:3000/student/dashboard', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    // AI Assistant Tab
    const aiBtn = page.locator('aside nav button:has-text("DOCS AI Assistant")');
    if (await aiBtn.isVisible()) {
      await aiBtn.click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: path.join(OUTPUT_DIR, 'AIFeedback.png') });
      console.log('Saved AIFeedback.png');
    }

    // Go to Course Experiments tab
    const expTab = page.locator('aside nav button:has-text("Course Experiments")');
    if (await expTab.isVisible()) {
      await expTab.click();
      await page.waitForTimeout(2000);

      const openPracticalBtn = page.locator('button:has-text("Open Practical")').first();
      if (await openPracticalBtn.isVisible()) {
        await openPracticalBtn.click();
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
      }
    }

    await context.close();
  } catch (e) {
    console.error('Error capturing student screens:', e);
  }

  await browser.close();
  console.log('Done capturing all requested screens!');
}

main().catch(console.error);
