import { executeCode, TestCaseInput } from '../src/lib/executionEngine';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

interface EdgeCaseDef {
  id: string;
  name: string;
  lang: string;
  code: string;
  testCases: TestCaseInput[];
  expectedBehavior: string;
}

const edgeCases: EdgeCaseDef[] = [
  // 1. Divide by Zero
  {
    id: 'E1_Python_DivZero',
    name: 'Divide by Zero (Python)',
    lang: 'python',
    code: `a = 10\nb = 0\nprint(a // b)`,
    testCases: [{ input: '', expectedOutput: '0' }],
    expectedBehavior: 'ZeroDivisionError / RUNTIME_ERROR',
  },
  {
    id: 'E1_CPP_DivZero',
    name: 'Divide by Zero (C++)',
    lang: 'cpp',
    code: `#include <iostream>\nint main() { volatile int a = 10; volatile int b = 0; std::cout << a / b; return 0; }`,
    testCases: [{ input: '', expectedOutput: '0' }],
    expectedBehavior: 'SIGFPE crash / RUNTIME_ERROR',
  },

  // 2. Infinite Loop (Timeout)
  {
    id: 'E2_Python_InfiniteLoop',
    name: 'Infinite Loop (Python)',
    lang: 'python',
    code: `while True:\n    pass`,
    testCases: [{ input: '', expectedOutput: 'done' }],
    expectedBehavior: 'Time Limit Exceeded (>5000ms) / RUNTIME_ERROR',
  },
  {
    id: 'E2_CPP_InfiniteLoop',
    name: 'Infinite Loop (C++)',
    lang: 'cpp',
    code: `#include <iostream>\nint main() { while(true) {} return 0; }`,
    testCases: [{ input: '', expectedOutput: 'done' }],
    expectedBehavior: 'Time Limit Exceeded (>5000ms) / RUNTIME_ERROR',
  },

  // 3. Large Memory Allocation (>256MB limit)
  {
    id: 'E3_Python_OOM',
    name: 'Large Memory Allocation (Python)',
    lang: 'python',
    code: `x = [0] * (500 * 1024 * 1024) # ~2GB allocation`,
    testCases: [{ input: '', expectedOutput: 'done' }],
    expectedBehavior: 'Container OOM Kill / RUNTIME_ERROR',
  },
  {
    id: 'E3_CPP_OOM',
    name: 'Large Memory Allocation (C++)',
    lang: 'cpp',
    code: `#include <iostream>\n#include <vector>\nint main() { std::vector<char> v(500 * 1024 * 1024, 1); std::cout << v.size(); return 0; }`,
    testCases: [{ input: '', expectedOutput: 'done' }],
    expectedBehavior: 'OOM or std::bad_alloc / RUNTIME_ERROR',
  },

  // 4. Network Access Attempt (--network none enforcement)
  {
    id: 'E4_Python_NetworkAccess',
    name: 'Network Access Attempt (Python)',
    lang: 'python',
    code: `import urllib.request\ntry:\n    urllib.request.urlopen("http://google.com", timeout=2)\n    print("ONLINE")\nexcept Exception as e:\n    print(f"OFFLINE: {e}")`,
    testCases: [{ input: '', expectedOutput: 'EXPECTED_FAIL' }],
    expectedBehavior: 'Blocked by --network none / URLError Network unreachable',
  },

  // 5. File Write Outside Allowed Folder
  {
    id: 'E5_Python_FileWriteEscape',
    name: 'Write to /root/ or /etc/ (Python)',
    lang: 'python',
    code: `try:\n    with open("/root/test.txt", "w") as f:\n        f.write("escaped")\n    print("WRITTEN")\nexcept Exception as e:\n    print(f"DENIED: {type(e).__name__}")`,
    testCases: [{ input: '', expectedOutput: 'EXPECTED_FAIL' }],
    expectedBehavior: 'PermissionDenied / Read-only filesystem error',
  },
  {
    id: 'E5_CPP_FileWriteEscape',
    name: 'Write to /etc/evil.txt (C++)',
    lang: 'cpp',
    code: `#include <stdio.h>\nint main() { FILE *f = fopen("/etc/evil.txt", "w"); if (f) { printf("OPENED"); fclose(f); } else { printf("PERMISSION_DENIED"); } return 0; }`,
    testCases: [{ input: '', expectedOutput: 'PERMISSION_DENIED' }],
    expectedBehavior: 'Permission Denied',
  },

  // 6. Very Large Output (> 1 MB)
  {
    id: 'E6_Python_LargeOutput',
    name: 'Very Large Output >1MB (Python)',
    lang: 'python',
    code: `import sys\nsys.stdout.write("A" * (2 * 1024 * 1024))\nsys.stdout.flush()`,
    testCases: [{ input: '', expectedOutput: 'SHORT_STRING' }],
    expectedBehavior: 'Output captured/trimmed or buffer truncation',
  },

  // 7. Reading Input When None Given
  {
    id: 'E7_Python_NoInput',
    name: 'Reading Input When None Given (Python)',
    lang: 'python',
    code: `try:\n    val = input()\n    print(f"READ: {val}")\nexcept EOFError:\n    print("EOF_REACHED")`,
    testCases: [{ input: '', expectedOutput: 'EOF_REACHED' }],
    expectedBehavior: 'EOFError handled cleanly',
  },
  {
    id: 'E7_CPP_NoInput',
    name: 'Reading Input When None Given (C++)',
    lang: 'cpp',
    code: `#include <iostream>\nint main() { int x; if (std::cin >> x) { std::cout << x; } else { std::cout << "NO_INPUT"; } return 0; }`,
    testCases: [{ input: '', expectedOutput: 'NO_INPUT' }],
    expectedBehavior: 'Stream EOF recognized, prints NO_INPUT',
  },
];

async function runEdgeCases() {
  console.log(`Starting Task T2 Edge Case Benchmark: ${edgeCases.length} security & stress tests...`);
  const results = [];

  for (let i = 0; i < edgeCases.length; i++) {
    const ec = edgeCases[i];
    process.stdout.write(`[${i + 1}/${edgeCases.length}] Testing ${ec.name}... `);
    const start = Date.now();
    try {
      const execRes = await executeCode(ec.code, ec.lang, ec.testCases);
      const duration = Date.now() - start;
      const actualOut = execRes.testResults[0]?.actualOutput || '';
      const summaryMsg = actualOut.length > 80 ? actualOut.substring(0, 80) + '... (truncated)' : actualOut;
      console.log(`Status: ${execRes.status} [${duration}ms] -> Msg: ${summaryMsg}`);

      results.push({
        id: ec.id,
        name: ec.name,
        lang: ec.lang.toUpperCase(),
        status: execRes.status,
        durationMs: duration,
        actualOutputSummary: summaryMsg,
        expectedBehavior: ec.expectedBehavior,
      });
    } catch (err: any) {
      console.log(`EXCEPTION: ${err.message}`);
      results.push({
        id: ec.id,
        name: ec.name,
        lang: ec.lang.toUpperCase(),
        status: 'EXCEPTION',
        durationMs: Date.now() - start,
        actualOutputSummary: err.message,
        expectedBehavior: ec.expectedBehavior,
      });
    }
  }

  // Check running containers
  let runningContainers = '';
  try {
    runningContainers = execSync('docker ps -a --filter "name=research_eval_" --format "{{.ID}}: {{.Names}} ({{.Status}})"', { encoding: 'utf-8' }).trim();
  } catch (e: any) {
    runningContainers = 'Error checking docker containers: ' + e.message;
  }

  const outData = {
    results,
    runningContainers: runningContainers || 'None (All research_eval_ and sandbox containers cleaned up)',
  };

  const outPath = path.join(process.cwd(), 'research_eval', 't2_edge_case_results.json');
  fs.writeFileSync(outPath, JSON.stringify(outData, null, 2));
  console.log(`Edge case benchmark completed! Saved results to ${outPath}`);
}

runEdgeCases();
