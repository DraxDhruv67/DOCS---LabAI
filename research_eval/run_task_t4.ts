import { executionQueue } from '../src/lib/executionQueue';
import { TestCaseInput } from '../src/lib/executionEngine';
import os from 'os';
import fs from 'fs';
import path from 'path';

const cppProgram = `#include <iostream>
int main() {
    int a, b;
    if (std::cin >> a >> b) {
        std::cout << (a + b) << std::endl;
    }
    return 0;
}`;

const testCases: TestCaseInput[] = [
  { input: '25 75', expectedOutput: '100' },
  { input: '-10 30', expectedOutput: '20' },
];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sampleSystemStats() {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMemMB = Math.round((totalMem - freeMem) / (1024 * 1024));
  const freeMemMB = Math.round(freeMem / (1024 * 1024));
  return { usedMemMB, freeMemMB };
}

async function runConcurrencyLevel(level: number) {
  console.log(`\n--- Starting Concurrency Test: ${level} Simultaneous Runs ---`);
  const telemetryBefore = executionQueue.getTelemetry();
  console.log(`Queue Config: maxConcurrency = ${telemetryBefore.maxConcurrency}`);

  let peakUsedMemMB = 0;
  let statsInterval = setInterval(() => {
    const s = sampleSystemStats();
    if (s.usedMemMB > peakUsedMemMB) peakUsedMemMB = s.usedMemMB;
  }, 100);

  const startBatch = Date.now();
  const promises = [];

  for (let i = 0; i < level; i++) {
    const runId = i + 1;
    const startRun = Date.now();
    const p = executionQueue.enqueue(cppProgram, 'cpp', testCases).then(
      (res) => {
        const duration = Date.now() - startRun;
        return { runId, success: res.status === 'PASSED', duration, status: res.status };
      },
      (err) => {
        const duration = Date.now() - startRun;
        return { runId, success: false, duration, error: err.message };
      }
    );
    promises.push(p);
  }

  const runResults = await Promise.all(promises);
  clearInterval(statsInterval);
  const totalBatchTime = Date.now() - startBatch;

  const failures = runResults.filter((r) => !r.success).length;
  const durations = runResults.map((r) => r.duration);
  const minTime = Math.min(...durations);
  const maxTime = Math.max(...durations);
  const meanTime = Math.round(durations.reduce((a, b) => a + b, 0) / durations.length);

  console.log(`Level ${level} Done in ${totalBatchTime}ms.`);
  console.log(`Time per run: Min=${minTime}ms, Mean=${meanTime}ms, Max=${maxTime}ms | Failures=${failures}`);
  console.log(`Peak Host Memory Used during batch: ${peakUsedMemMB} MB`);

  return {
    level,
    concurrencyLimit: telemetryBefore.maxConcurrency,
    totalBatchTimeMs: totalBatchTime,
    minRunTimeMs: minTime,
    meanRunTimeMs: meanTime,
    maxRunTimeMs: maxTime,
    failures,
    peakUsedMemMB,
    runs: runResults,
  };
}

async function main() {
  const levels = [1, 3, 5, 10];
  const summary = [];

  for (const lvl of levels) {
    const res = await runConcurrencyLevel(lvl);
    summary.push(res);
    console.log('Cooldown for 5 seconds...');
    await sleep(5000);
  }

  const outPath = path.join(process.cwd(), 'research_eval', 't4_concurrency_results.json');
  fs.writeFileSync(outPath, JSON.stringify(summary, null, 2));
  console.log(`\nAll concurrency levels finished! Saved results to ${outPath}`);
}

main();
