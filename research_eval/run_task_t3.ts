import { executeCode, TestCaseInput } from '../src/lib/executionEngine';
import fs from 'fs';
import path from 'path';

const testCases: TestCaseInput[] = [
  { input: '12 8', expectedOutput: '20' },
  { input: '45 55', expectedOutput: '100' },
];

const langPrograms: Record<string, string> = {
  python: `import sys\ntokens = sys.stdin.read().split()\nif len(tokens) >= 2:\n    print(int(tokens[0]) + int(tokens[1]))`,
  c: `#include <stdio.h>\nint main() { int a, b; if (scanf("%d %d", &a, &b) == 2) printf("%d\\n", a + b); return 0; }`,
  cpp: `#include <iostream>\nint main() { int a, b; if (std::cin >> a >> b) std::cout << a + b << std::endl; return 0; }`,
  java: `import java.util.Scanner;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNextInt()) {\n            System.out.println(sc.nextInt() + sc.nextInt());\n        }\n    }\n}`,
};

function getMedian(arr: number[]): number {
  if (arr.length === 0) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function getStats(arr: number[]) {
  if (arr.length === 0) return { min: 0, mean: 0, median: 0, max: 0 };
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const sum = arr.reduce((a, b) => a + b, 0);
  const mean = sum / arr.length;
  const median = getMedian(arr);
  return {
    min: Math.round(min),
    mean: Math.round(mean),
    median: Math.round(median),
    max: Math.round(max),
  };
}

async function runTimingBenchmark() {
  console.log('Starting Task T3 Timing Benchmark (20 runs per language)...');
  const allResults: Record<string, any> = {};

  const languages = ['python', 'c', 'cpp', 'java'];

  for (const lang of languages) {
    console.log(`\n=== Benchmarking ${lang.toUpperCase()} (20 runs) ===`);
    const code = langPrograms[lang];
    const totalTimes: number[] = [];
    const engineTimes: number[] = [];

    for (let r = 1; r <= 20; r++) {
      const t0 = Date.now();
      const res = await executeCode(code, lang, testCases);
      const wallTime = Date.now() - t0;
      const engTime = res.executionTime;

      totalTimes.push(wallTime);
      engineTimes.push(engTime);
      process.stdout.write(`Run ${r}: Wall=${wallTime}ms, Engine=${engTime}ms, Verdict=${res.status} | `);
      if (r % 4 === 0) console.log();
    }
    console.log();

    const coldTotal = totalTimes[0];
    const coldEngine = engineTimes[0];

    const warmTotalList = totalTimes.slice(1);
    const warmEngineList = engineTimes.slice(1);

    const warmTotalStats = getStats(warmTotalList);
    const warmEngineStats = getStats(warmEngineList);

    allResults[lang] = {
      cold: { total: coldTotal, engine: coldEngine },
      warmTotalStats,
      warmEngineStats,
      rawRuns: totalTimes.map((t, idx) => ({ run: idx + 1, totalMs: t, engineMs: engineTimes[idx] })),
    };
  }

  const outPath = path.join(process.cwd(), 'research_eval', 't3_timing_results.json');
  fs.writeFileSync(outPath, JSON.stringify(allResults, null, 2));
  console.log(`Timing benchmark complete! Saved to ${outPath}`);
}

runTimingBenchmark();
