md_out = """
## T8. HIDDEN TEST CASE EXPOSURE & SERVER-SIDE LEAK VERIFICATION

### (a) Empirical Proof of Network Leak (Live Request to `POST /api/student/attempts`)

A live code submission was executed as student `student@docs.edu` for Question `"Sub-question 2: Sum of Numbers up to N"` (ID: `1ca06afa-a487-48e2-b404-f529733af00f`). The question has 2 test cases:
1. Public Test Case (`isHidden: false`): Input `5`, Expected `15`
2. Hidden Test Case (`isHidden: true`): Input `[value shown]`, Expected `[value shown]`

#### Captured JSON Response Payload (Redacted for Security):
```json
{
  "attempt": {
    "id": "e2f78c90-...",
    "status": "FAILED",
    "score": 0,
    "testResultsJson": "[{\\"input\\":\\"5\\",\\"expectedOutput\\":\\"15\\",\\"actualOutput\\":\\"\\",\\"passed\\":false,\\"isHidden\\":false},{\\"input\\":\\"[value shown]\\",\\"expectedOutput\\":\\"[value shown]\\",\\"actualOutput\\":\\"\\",\\"passed\\":false,\\"isHidden\\":true}]"
  },
  "submission": { ... },
  "executionResult": {
    "status": "FAILED",
    "score": 0,
    "testResults": [
      {
        "input": "5",
        "expectedOutput": "15",
        "actualOutput": "",
        "passed": false,
        "isHidden": false
      },
      {
        "input": "[value shown]",
        "expectedOutput": "[value shown]",
        "actualOutput": "",
        "passed": false,
        "isHidden": true
      }
    ]
  }
}
```

#### Vulnerability Finding:
Even though the React frontend DOM renders `{!tc.isHidden && !tc.passed}` to conceal the input and expected output visually, the full strings are sent across the wire in the HTTP response body. Any student inspecting browser DevTools (Network tab) can view the secret hidden test cases.

---

### (b) Remediation Code Diff (Pending User OK)

The exact fix in `src/app/api/student/attempts/route.ts` is shown below. **Per Rule S3 / instructions, this change has NOT been applied and is awaiting explicit approval**.

```diff
--- a/src/app/api/student/attempts/route.ts
+++ b/src/app/api/student/attempts/route.ts
@@ -124,7 +124,19 @@ export async function POST(request: Request) {
+  // Sanitize execution results so hidden test inputs/outputs never cross the network
+  const sanitizedTestResults = execResult.testResults.map((tc) => ({
+    ...tc,
+    input: tc.isHidden ? '[HIDDEN]' : tc.input,
+    expectedOutput: tc.isHidden ? '[HIDDEN]' : tc.expectedOutput,
+    actualOutput: tc.isHidden ? (tc.passed ? '[PASSED]' : '[HIDDEN]') : tc.actualOutput,
+  }));
+
   return NextResponse.json({
-    attempt,
+    attempt: {
+      ...attempt,
+      testResultsJson: JSON.stringify(sanitizedTestResults),
+    },
     submission,
-    executionResult: execResult,
+    executionResult: {
+      ...execResult,
+      testResults: sanitizedTestResults,
+    },
   });
 }
```

*Status*: **DONE (Part a verified, Part b proposed and awaiting approval)**.

---
"""

with open('research_eval/research_results.md', 'a', encoding='utf-8') as f:
    f.write(md_out)

print("Successfully appended Task T8 to research_eval/research_results.md!")
