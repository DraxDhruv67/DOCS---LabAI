import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { prisma } from '../src/lib/prisma';
import { signJwtToken } from '../src/lib/auth';

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const OUTPUT_DIR = path.join(process.cwd(), 'screenshots');

async function sendCDP(ws: WebSocket, method: string, params: any = {}): Promise<any> {
  const id = Math.floor(Math.random() * 1000000);
  return new Promise((resolve, reject) => {
    const handler = (evt: MessageEvent) => {
      try {
        const data = JSON.parse(evt.data.toString());
        if (data.id === id) {
          ws.removeEventListener('message', handler);
          if (data.error) reject(data.error);
          else resolve(data.result);
        }
      } catch (e) {
        // ignore parse error
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}

async function capture() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // 1. Generate JWT tokens for Admin, Faculty, and Student
  const adminUser = await prisma.user.findFirst({ where: { role: 'ADMIN' }, include: { department: true } });
  const facultyUser = await prisma.user.findFirst({ where: { role: 'FACULTY' }, include: { department: true } });
  const studentUser = await prisma.user.findFirst({ where: { role: 'STUDENT' }, include: { department: true, batch: { include: { division: true } } } });

  const adminToken = adminUser ? signJwtToken({ id: adminUser.id, email: adminUser.email, name: adminUser.name, role: 'ADMIN' }) : '';
  const facultyToken = facultyUser ? signJwtToken({ id: facultyUser.id, email: facultyUser.email, name: facultyUser.name, role: 'FACULTY' }) : '';
  const studentToken = studentUser ? signJwtToken({ id: studentUser.id, email: studentUser.email, name: studentUser.name, role: 'STUDENT', batchId: studentUser.batchId }) : '';

  // 2. Launch headless Edge with debugging port
  const tmpUserDataDir = path.join(process.cwd(), '.exec-tmp', 'edge-profile-' + Date.now());
  fs.mkdirSync(tmpUserDataDir, { recursive: true });

  const edgeProc = spawn(EDGE_PATH, [
    '--headless=new',
    '--remote-debugging-port=9222',
    `--user-data-dir=${tmpUserDataDir}`,
    '--window-size=1440,900',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank',
  ]);

  await sleep(2500);

  // 3. Connect to CDP
  const versionRes = await fetch('http://127.0.0.1:9222/json/list');
  const pages = await versionRes.json();
  const targetPage = pages[0];
  const ws = new WebSocket(targetPage.webSocketDebuggerUrl);

  await new Promise<void>((resolve, reject) => {
    ws.onopen = () => resolve();
    ws.onerror = (e) => reject(e);
  });

  await sendCDP(ws, 'Page.enable');
  await sendCDP(ws, 'Network.enable');
  await sendCDP(ws, 'Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });

  async function takeScreenshotOf(url: string, token: string, filename: string, waitMs = 3000, extraEval?: string) {
    console.log(`Capturing ${filename} from ${url}...`);
    // Clear and set cookie
    await sendCDP(ws, 'Network.clearBrowserCookies');
    await sendCDP(ws, 'Network.setCookie', {
      name: 'token',
      value: token,
      domain: 'localhost',
      path: '/',
      httpOnly: false,
    });

    await sendCDP(ws, 'Page.navigate', { url });
    await sleep(waitMs);

    if (extraEval) {
      await sendCDP(ws, 'Runtime.evaluate', { expression: extraEval });
      await sleep(1500);
    }

    const { data } = await sendCDP(ws, 'Page.captureScreenshot', { format: 'png' });
    const filePath = path.join(OUTPUT_DIR, filename);
    fs.writeFileSync(filePath, Buffer.from(data, 'base64'));
    console.log(`Saved: ${filePath}`);
  }

  try {
    // 1. Admin Panel
    await takeScreenshotOf('http://localhost:3000/admin/dashboard', adminToken, 'Admin.png', 4000);

    // 2. Admin Analytics Screen
    await takeScreenshotOf(
      'http://localhost:3000/admin/dashboard',
      adminToken,
      'Analytics.png',
      3000,
      `(() => {
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Analytics'));
        if (btn) btn.click();
      })()`
    );

    // 3. Faculty Panel
    await takeScreenshotOf('http://localhost:3000/faculty/dashboard', facultyToken, 'Faculty.png', 4000);

    // 4. Plagiarism & AI Audit Screen
    await takeScreenshotOf(
      'http://localhost:3000/faculty/dashboard',
      facultyToken,
      'PlagiarismReport.png',
      3000,
      `(() => {
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Plag'));
        if (btn) btn.click();
      })()`
    );

    // 5. Student Panel
    await takeScreenshotOf('http://localhost:3000/student/dashboard', studentToken, 'Student.png', 4000);

    // 6. Code Editor & Workspace Screen
    await takeScreenshotOf(
      'http://localhost:3000/student/dashboard',
      studentToken,
      'CodeEditor.png',
      4000,
      `(() => {
        const openBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Open Practical'));
        if (openBtn) openBtn.click();
      })()`
    );

    // 7. Result & Test Suite Screen (Run Code)
    await takeScreenshotOf(
      'http://localhost:3000/student/dashboard',
      studentToken,
      'ResultScreen.png',
      4000,
      `(() => {
        const openBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Open Practical'));
        if (openBtn) openBtn.click();
        setTimeout(() => {
          const runBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Run Code'));
          if (runBtn) runBtn.click();
        }, 1500);
      })()`
    );

    // 8. AI Feedback Screen
    await takeScreenshotOf(
      'http://localhost:3000/student/dashboard',
      studentToken,
      'AIFeedback.png',
      4000,
      `(() => {
        const aiTab = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('DOCS AI'));
        if (aiTab) aiTab.click();
      })()`
    );

    console.log('All screenshots captured successfully!');
  } finally {
    ws.close();
    edgeProc.kill();
    try {
      fs.rmSync(tmpUserDataDir, { recursive: true, force: true });
    } catch {}
  }
}

capture()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error('Screenshot capture error:', e);
    process.exit(1);
  });
