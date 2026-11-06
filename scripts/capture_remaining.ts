import { chromium } from 'playwright';
import path from 'path';
import { prisma } from '../src/lib/prisma';
import { signJwtToken } from '../src/lib/auth';

const OUTPUT_DIR = path.join(process.cwd(), 'screenshots');

async function main() {
  const adminUser = await prisma.user.findFirst({ where: { role: 'ADMIN' }, include: { department: true } });
  const studentUser = await prisma.user.findFirst({ where: { role: 'STUDENT' }, include: { department: true, batch: { include: { division: true } } } });

  const adminToken = adminUser ? signJwtToken({ id: adminUser.id, email: adminUser.email, name: adminUser.name, role: 'ADMIN' }) : '';
  const studentToken = studentUser ? signJwtToken({ id: studentUser.id, email: studentUser.email, name: studentUser.name, role: 'STUDENT', batchId: studentUser.batchId }) : '';

  const browser = await chromium.launch({ channel: 'msedge', headless: true });

  // 1. Admin Analytics
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addCookies([{ name: 'docs_token', value: adminToken, domain: 'localhost', path: '/' }]);
    const page = await context.newPage();
    await page.goto('http://localhost:3000/admin/dashboard', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    await page.screenshot({ path: path.join(OUTPUT_DIR, 'Admin.png') });

    // Click Analytics
    const analyticsNav = page.locator('button', { hasText: 'System Analytics' });
    if (await analyticsNav.count() > 0) {
      await analyticsNav.first().click();
      await page.waitForTimeout(2500);
      await page.screenshot({ path: path.join(OUTPUT_DIR, 'Analytics.png') });
      console.log('Saved Analytics.png');
    }
    await context.close();
  }

  // 2. Student Code Editor, Result, and AI Feedback
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addCookies([{ name: 'docs_token', value: studentToken, domain: 'localhost', path: '/' }]);
    const page = await context.newPage();
    await page.goto('http://localhost:3000/student/dashboard', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);

    // AI Assistant
    const aiNav = page.locator('button', { hasText: 'DOCS AI Assistant' });
    if (await aiNav.count() > 0) {
      await aiNav.first().click();
      await page.waitForTimeout(2000);
      await page.screenshot({ path: path.join(OUTPUT_DIR, 'AIFeedback.png') });
      console.log('Saved AIFeedback.png');
    }

    // Go back to Practical Lab Sessions / Course Experiments
    await page.goto('http://localhost:3000/student/dashboard', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    // Click "Enter Live Lab" or "Open Workspace"
    const enterBtn = page.locator('button', { hasText: /Enter Live Lab|Open Workspace/i }).first();
    if (await enterBtn.isVisible()) {
      await enterBtn.click();
      await page.waitForTimeout(4000);
      await page.screenshot({ path: path.join(OUTPUT_DIR, 'CodeEditor.png') });
      console.log('Saved CodeEditor.png');

      // Click "Run Code"
      const runBtn = page.locator('button', { hasText: 'Run Code' }).first();
      if (await runBtn.isVisible()) {
        await runBtn.click();
        await page.waitForTimeout(6000);
        await page.screenshot({ path: path.join(OUTPUT_DIR, 'ResultScreen.png') });
        console.log('Saved ResultScreen.png');
      }
    }

    await context.close();
  }

  await browser.close();
  console.log('Finished capturing all remaining screens!');
}

main().catch(console.error);
