import { executeCode, TestCaseInput } from '../src/lib/executionEngine';
import fs from 'fs';
import path from 'path';

interface TestCaseDef {
  lang: string;
  name: string;
  code: string;
  expectedVerdict: 'PASSED' | 'FAILED' | 'COMPILATION_ERROR' | 'RUNTIME_ERROR';
  description: string;
}

const testCases: TestCaseInput[] = [
  { input: '3 5', expectedOutput: '8', isHidden: false },
  { input: '10 20', expectedOutput: '30', isHidden: false },
  { input: '-4 10', expectedOutput: '6', isHidden: true },
  { input: '100 250', expectedOutput: '350', isHidden: true },
];

const programs: TestCaseDef[] = [
  // ================= C =================
  {
    lang: 'c',
    name: 'C_Prog1_Standard',
    description: 'Style A: Standard scanf/printf',
    expectedVerdict: 'PASSED',
    code: `#include <stdio.h>
int main() {
    int a, b;
    if (scanf("%d %d", &a, &b) == 2) {
        printf("%d\\n", a + b);
    }
    return 0;
}`,
  },
  {
    lang: 'c',
    name: 'C_Prog2_Function',
    description: 'Style B: Helper add function',
    expectedVerdict: 'PASSED',
    code: `#include <stdio.h>
int add(int x, int y) { return x + y; }
int main() {
    int x, y;
    scanf("%d %d", &x, &y);
    printf("%d", add(x, y));
    return 0;
}`,
  },
  {
    lang: 'c',
    name: 'C_Prog3_Pointers',
    description: 'Style C: Pointer arithmetic',
    expectedVerdict: 'PASSED',
    code: `#include <stdio.h>
int main() {
    int arr[2];
    int *p = arr;
    scanf("%d %d", p, p + 1);
    printf("%d\\n", *p + *(p + 1));
    return 0;
}`,
  },
  {
    lang: 'c',
    name: 'C_Prog4_WrongOutput',
    description: 'Wrong Output: Performs subtraction instead of addition',
    expectedVerdict: 'FAILED',
    code: `#include <stdio.h>
int main() {
    int a, b;
    scanf("%d %d", &a, &b);
    printf("%d\\n", a - b);
    return 0;
}`,
  },
  {
    lang: 'c',
    name: 'C_Prog5_CompileError',
    description: 'Compile Error: Missing semicolon and invalid syntax',
    expectedVerdict: 'COMPILATION_ERROR',
    code: `#include <stdio.h>
int main() {
    int a, b
    scanf("%d %d", &a, &b)
    printf("%d\\n", a + b)
    return 0
}`,
  },
  {
    lang: 'c',
    name: 'C_Prog6_TrailingSpace',
    description: 'Format Check: Prints sum with a trailing space',
    expectedVerdict: 'PASSED', // Because executionEngine uses .trim() on output
    code: `#include <stdio.h>
int main() {
    int a, b;
    scanf("%d %d", &a, &b);
    printf("%d ", a + b);
    return 0;
}`,
  },

  // ================= C++ =================
  {
    lang: 'cpp',
    name: 'CPP_Prog1_Standard',
    description: 'Style A: Standard cin/cout',
    expectedVerdict: 'PASSED',
    code: `#include <iostream>
using namespace std;
int main() {
    int a, b;
    if (cin >> a >> b) {
        cout << a + b << endl;
    }
    return 0;
}`,
  },
  {
    lang: 'cpp',
    name: 'CPP_Prog2_OOP',
    description: 'Style B: Class and method encapsulation',
    expectedVerdict: 'PASSED',
    code: `#include <iostream>
class Adder {
public:
    static int sum(int a, int b) { return a + b; }
};
int main() {
    int x, y;
    std::cin >> x >> y;
    std::cout << Adder::sum(x, y);
    return 0;
}`,
  },
  {
    lang: 'cpp',
    name: 'CPP_Prog3_Lambda',
    description: 'Style C: C++11 Lambda expression',
    expectedVerdict: 'PASSED',
    code: `#include <iostream>
int main() {
    auto add = [](int a, int b) { return a + b; };
    int n1, n2;
    std::cin >> n1 >> n2;
    std::cout << add(n1, n2) << "\\n";
    return 0;
}`,
  },
  {
    lang: 'cpp',
    name: 'CPP_Prog4_WrongOutput',
    description: 'Wrong Output: Multiplies instead of adds',
    expectedVerdict: 'FAILED',
    code: `#include <iostream>
using namespace std;
int main() {
    int a, b;
    cin >> a >> b;
    cout << a * b << endl;
    return 0;
}`,
  },
  {
    lang: 'cpp',
    name: 'CPP_Prog5_CompileError',
    description: 'Compile Error: Undefined symbol and missing semicolon',
    expectedVerdict: 'COMPILATION_ERROR',
    code: `#include <iostream>
int main() {
    int a, b;
    cin >> a >> b // missing semicolon and undefined cin without namespace
    cout << a + b;
    return 0;
}`,
  },
  {
    lang: 'cpp',
    name: 'CPP_Prog6_TrailingSpace',
    description: 'Format Check: Prints sum with trailing space',
    expectedVerdict: 'PASSED', // Because executionEngine uses .trim()
    code: `#include <iostream>
using namespace std;
int main() {
    int a, b;
    cin >> a >> b;
    cout << (a + b) << " ";
    return 0;
}`,
  },

  // ================= Python =================
  {
    lang: 'python',
    name: 'Python_Prog1_Standard',
    description: 'Style A: Standard sys.stdin.read().split()',
    expectedVerdict: 'PASSED',
    code: `import sys
tokens = sys.stdin.read().split()
if len(tokens) >= 2:
    print(int(tokens[0]) + int(tokens[1]))
`,
  },
  {
    lang: 'python',
    name: 'Python_Prog2_MapInput',
    description: 'Style B: map(int, input().split())',
    expectedVerdict: 'PASSED',
    code: `a, b = map(int, input().split())
print(a + b)
`,
  },
  {
    lang: 'python',
    name: 'Python_Prog3_Functional',
    description: 'Style C: sum() over list comprehension',
    expectedVerdict: 'PASSED',
    code: `import sys
print(sum([int(x) for x in sys.stdin.read().split()]))
`,
  },
  {
    lang: 'python',
    name: 'Python_Prog4_WrongOutput',
    description: 'Wrong Output: Adds constant + 10 to output',
    expectedVerdict: 'FAILED',
    code: `a, b = map(int, input().split())
print(a + b + 10)
`,
  },
  {
    lang: 'python',
    name: 'Python_Prog5_SyntaxError',
    description: 'Syntax Error: Incomplete expression and invalid token',
    expectedVerdict: 'RUNTIME_ERROR', // In executionEngine, python syntax errors terminate with non-zero exit during run phase
    code: `def add(a, b
    return a + b
a, b = map(int, input().split())
print(add(a, b))
`,
  },
  {
    lang: 'python',
    name: 'Python_Prog6_TrailingSpace',
    description: 'Format Check: Prints sum with trailing space',
    expectedVerdict: 'PASSED', // Trimmed by engine
    code: `a, b = map(int, input().split())
print(f"{a + b} ", end="")
`,
  },

  // ================= Java =================
  {
    lang: 'java',
    name: 'Java_Prog1_Scanner',
    description: 'Style A: Standard Scanner',
    expectedVerdict: 'PASSED',
    code: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int a = sc.nextInt();
            int b = sc.nextInt();
            System.out.println(a + b);
        }
    }
}`,
  },
  {
    lang: 'java',
    name: 'Java_Prog2_BufferedReader',
    description: 'Style B: BufferedReader and StringTokenizer',
    expectedVerdict: 'PASSED',
    code: `import java.io.*;
import java.util.StringTokenizer;
public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();
        if (line != null) {
            StringTokenizer st = new StringTokenizer(line);
            int a = Integer.parseInt(st.nextToken());
            int b = Integer.parseInt(st.nextToken());
            System.out.println(a + b);
        }
    }
}`,
  },
  {
    lang: 'java',
    name: 'Java_Prog3_OOPMethod',
    description: 'Style C: Static helper method',
    expectedVerdict: 'PASSED',
    code: `import java.util.Scanner;
public class Main {
    private static int calculate(int x, int y) {
        return x + y;
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println(calculate(a, b));
    }
}`,
  },
  {
    lang: 'java',
    name: 'Java_Prog4_WrongOutput',
    description: 'Wrong Output: Prints a - b instead of a + b',
    expectedVerdict: 'FAILED',
    code: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println(a - b);
    }
}`,
  },
  {
    lang: 'java',
    name: 'Java_Prog5_CompileError',
    description: 'Compile Error: Missing semicolon and bracket mismatch',
    expectedVerdict: 'COMPILATION_ERROR',
    code: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in)
        int a = sc.nextInt();
        System.out.println(a);
    // missing closing bracket
`,
  },
  {
    lang: 'java',
    name: 'Java_Prog6_TrailingSpace',
    description: 'Format Check: Prints sum with trailing space',
    expectedVerdict: 'PASSED', // Trimmed by engine
    code: `import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.print((a + b) + " ");
    }
}`,
  },
];

async function runBenchmark() {
  console.log(`Starting Task T1 Correctness Benchmark: ${programs.length} programs across C, C++, Python, Java...`);
  const results = [];

  for (let i = 0; i < programs.length; i++) {
    const p = programs[i];
    process.stdout.write(`[${i + 1}/${programs.length}] Running ${p.lang.toUpperCase()} - ${p.name}... `);
    const start = Date.now();
    try {
      const execRes = await executeCode(p.code, p.lang, testCases);
      const duration = Date.now() - start;
      const match = execRes.status === p.expectedVerdict;
      console.log(`Verdict: ${execRes.status} (Expected: ${p.expectedVerdict}) -> Match: ${match ? 'YES' : 'NO'} [${duration}ms]`);

      results.push({
        lang: p.lang.toUpperCase(),
        name: p.name,
        description: p.description,
        expectedVerdict: p.expectedVerdict,
        systemVerdict: execRes.status,
        match: match ? 'YES' : 'NO',
        durationMs: duration,
        score: execRes.score,
        testResults: execRes.testResults,
      });
    } catch (err: any) {
      console.log(`EXCEPTION: ${err.message}`);
      results.push({
        lang: p.lang.toUpperCase(),
        name: p.name,
        description: p.description,
        expectedVerdict: p.expectedVerdict,
        systemVerdict: 'RUNTIME_ERROR',
        match: p.expectedVerdict === 'RUNTIME_ERROR' ? 'YES' : 'NO',
        durationMs: Date.now() - start,
        error: err.message,
      });
    }
  }

  const outPath = path.join(process.cwd(), 'research_eval', 't1_correctness_results.json');
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
  console.log(`Benchmark completed! Saved results to ${outPath}`);
}

runBenchmark();
