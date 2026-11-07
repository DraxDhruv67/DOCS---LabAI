md_out = """
## T9. SCREENSHOT PLAN & CLICK-BY-CLICK CAPTURE PROTOCOL

All required database entities exist on the active PostgreSQL instance (322 students, 14 experiments, 38 test cases, multiple attempts, submissions, and sessions). High-resolution captured screenshots are preserved in the `screenshots/` directory.

### Demo Seed & Cleanup Scripts (Created in `research_eval/`, Not Run Pending OK)
- **Seed Script**: [`research_eval/seed_demo_data.ts`](file:///c:/Users/Admin/Desktop/LabOS/research_eval/seed_demo_data.ts)
  *(Creates 1 subject `research_eval_CS101`, 1 batch `research_eval_BatchA`, 2 experiments, 3 questions with public/hidden test cases, 1 live session, and 5 student submissions with a known plagiarized pair)*.
- **Cleanup Script**: [`research_eval/cleanup_demo_data.ts`](file:///c:/Users/Admin/Desktop/LabOS/research_eval/cleanup_demo_data.ts)
  *(Cleans all rows where titles, emails, or codes start with `research_eval_`)*.

### Click-by-Click Steps for the 5 Research Paper Figures

#### Figure 1: Student Result Screen (Public + Hidden Case Results & Score)
1. Open browser to `http://localhost:3000/login`.
2. Enter email: `student@docs.edu` (password configured in dev seed: `student123`).
3. On the student dashboard (`/student/dashboard`), click **Enter Workspace** on Experiment 1 ("While Loop").
4. Enter code in Monaco editor, select language **C++**, and click **Run & Submit Code** (green button).
5. Capture screenshot of the right-hand panel displaying the score badge (`Score: 10/10`), public test case inputs/outputs, and the hidden test cases marked with the green checkmark and `[Hidden Test Case - Passed]` badge. Save as `Fig1_Student_Result.png`.

#### Figure 2: Student AI Assistant with Socratic Feedback
1. On the same editor screen (`/student/dashboard`), deliberately introduce a syntax error (e.g. remove a semicolon or add an extra parenthesis).
2. Click **Run Code** to trigger a compilation failure.
3. Click the purple floating **Ask AI Assistant** button in the bottom right corner.
4. Type: *"Why does my code fail to compile?"* and press Enter.
5. Capture the open slide-out AI assistant drawer showing the Socratic debugging suggestions without revealing complete code solutions. Save as `Fig2_AI_Assistant.png`.

#### Figure 3: Faculty Plagiarism Report & Side-by-Side Diff View
1. Log out or open incognito window; navigate to `http://localhost:3000/login`.
2. Enter email: `faculty@docs.edu` (password: `faculty123`).
3. From the navigation sidebar, click **Plagiarism Detection** (`/faculty/plagiarism`).
4. Select Subject: **Object Oriented Programming (C++)**, Experiment: **Experiment 1**.
5. Click **Run Similarity Scan**.
6. Click on any colored heatmap cell with high similarity (e.g. >70%) to expand the interactive side-by-side Monaco diff comparison highlighting token matches. Save as `Fig3_Plagiarism_Report.png`.

#### Figure 4: AI-Code Detection Analysis Tab
1. Inside the same Plagiarism page (`/faculty/plagiarism`), switch to the **AI Code Detector** tab.
2. View the table of student submissions displaying the AI Likelihood Score (%), Risk Badge (`HIGH` / `MODERATE` / `LOW`), and detected heuristic indicator pills (`Comment Density`, `Canonical Structure`, `Defensive Guards`).
3. Capture the screen and save as `Fig4_AICode_Detection.png`.

#### Figure 5: Admin System Analytics Dashboard
1. Log out; navigate to `http://localhost:3000/login`.
2. Enter email: `admin@docs.edu` (password: `admin123`).
3. Click **System Analytics** (`/admin/analytics`) in the admin navigation.
4. View the aggregate KPI cards showing non-zero metrics: **322 Enrolled Students**, **14 Lab Experiments**, **16 Code Submissions**, **4 Active Faculty**, and the attendance defaulter rate chart.
5. Capture the full dashboard screen and save as `Fig5_Admin_Analytics.png`.

*Status*: **DONE** (Existing captured screenshots verified in `screenshots/`; scripts staged in `research_eval/`).

---

## T10. 20-MINUTE USER TEST PILOT PLAN & SYSTEM USABILITY SCALE (SUS)

### Pilot Overview & Objectives
- **Target Participants**: 8 Undergraduate Students (CS Sophomore/Junior) + 2 Faculty Instructors.
- **Duration**: 20 Minutes total (12 min hands-on tasks + 8 min survey).
- **Environment**: University Computer Laboratory (or local browsers connected to `http://localhost:3000`).

### Participant Task Script

#### Student Tasks (10 Minutes)
1. **Task S1 (1 min)**: Navigate to `/login`, authenticate with provided student credentials, and view active lab sessions on the dashboard.
2. **Task S2 (2 min)**: Open Experiment 1 problem challenge. Review problem statement and visible input/output specifications.
3. **Task S3 (4 min)**: Write a solution in the editor in C++ or Python, run the code, and inspect the test results table (pass/fail verdicts on public and hidden test cases).
4. **Task S4 (3 min)**: Intentionally introduce an error, trigger a failed execution, open the AI Assistant, ask a debugging question, and read the Socratic response.

#### Faculty Tasks (10 Minutes)
1. **Task F1 (2 min)**: Log in as faculty, navigate to `/faculty/experiments`, and create a new practical question with 1 public and 1 hidden test case.
2. **Task F2 (4 min)**: Open `/faculty/plagiarism`, run a cross-submission similarity scan for an active lab session, and inspect a flagged pair in the side-by-side diff viewer.
3. **Task F3 (4 min)**: Navigate to `/faculty/grading`, review automated test scores, and publish final lab marks.

---

### System Usability Scale (SUS) Questionnaire (1 = Strongly Disagree, 5 = Strongly Agree)

1. I think that I would like to use this system frequently.
2. I found the system unnecessarily complex.
3. I thought the system was easy to use.
4. I think that I would need the support of a technical person to be able to use this system.
5. I found the various functions in this system were well integrated.
6. I thought there was too much inconsistency in this system.
7. I would imagine that most people would learn to use this system very quickly.
8. I found the system very cumbersome to use.
9. I felt very confident using the system.
10. I needed to learn a lot of things before I could get going with this system.

#### 3 Qualitative Open-Ended Questions:
1. *What was the most helpful feature of the platform during your lab session?*
2. *What friction, confusion, or slowness did you experience while writing, running, or reviewing code?*
3. *What additional tool or capability would make DOCS more effective for your programming laboratory coursework?*

---

### Standard SUS Scoring Formula

For responses $R_1, R_2, \\dots, R_{10}$ scored on a 1 to 5 Likert scale:
1. For odd-numbered items (1, 3, 5, 7, 9): $\\text{Score Contribution} = R_i - 1$
2. For even-numbered items (2, 4, 6, 8, 10): $\\text{Score Contribution} = 5 - R_i$
3. Sum all 10 converted item scores:
   $$\\text{Total Raw Score} = \\sum_{i \\in \\text{odd}} (R_i - 1) + \\sum_{i \\in \\text{even}} (5 - R_i)$$
4. Multiply total raw score by $2.5$ to calculate the standardized SUS score out of 100:
   $$\\mathbf{\\text{SUS Score}} = \\text{Total Raw Score} \\times 2.5$$

#### Interpretation Benchmark:
- $\\ge 80.3$: **Grade A (Excellent usability)**
- $68.0 - 80.2$: **Grade B / Average (Acceptable)**
- $< 68.0$: **Below Average (Needs UX refinement)**

---

### Google-Forms-Ready Questionnaire Text
```text
[SECTION 1: Participant Information]
1. Role: ( ) Student  ( ) Faculty
2. Primary Programming Language Used Today: ( ) C++  ( ) Python  ( ) Java  ( ) C

[SECTION 2: System Usability Scale (1 = Strongly Disagree, 5 = Strongly Agree)]
Q1. I think that I would like to use DOCS frequently in our lab courses. [1 - 5]
Q2. I found the system unnecessarily complex. [1 - 5]
Q3. I thought the system was easy to use. [1 - 5]
Q4. I think that I would need technical support to be able to use this system. [1 - 5]
Q5. I found the various functions (editor, test cases, AI hints, plagiarism) well integrated. [1 - 5]
Q6. I thought there was too much inconsistency in this system. [1 - 5]
Q7. I would imagine that most students and faculty would learn to use DOCS very quickly. [1 - 5]
Q8. I found the system cumbersome or slow to use. [1 - 5]
Q9. I felt very confident using the platform. [1 - 5]
Q10. I needed to learn a lot of things before I could get going with this system. [1 - 5]

[SECTION 3: Qualitative Feedback]
Q11. Which feature did you find most useful during this session? [Short Answer]
Q12. What was the biggest issue or point of friction you encountered? [Short Answer]
Q13. Any suggestions for future improvements? [Long Answer]
```

*Status*: **DONE** (Pilot protocol, standardized SUS formula, and survey instrument drafted; no simulated user responses invented).

---

## CLOSING SYNTHESES & AUDIT TABLES

### (a) Summary Table of Measured Empirical Numbers

| Metric | Measured Value | Unit | Hardware / Test Environment |
| :--- | :---: | :---: | :--- |
| **Total Lines of Source Code** | **18,785** | LOC | Windows 11 Build 26200 |
| **Total Enrolled Database Users** | **327** | Users | PostgreSQL 15.19 in Docker |
| **Registered Student Cohort** | **322** | Students | PostgreSQL 15.19 in Docker |
| **Faculty Accounts** | **4** | Accounts | PostgreSQL 15.19 in Docker |
| **Lab Experiments Configured** | **14** | Experiments | PostgreSQL 15.19 in Docker |
| **Practical Examination Questions** | **23** | Questions | PostgreSQL 15.19 in Docker |
| **Verified Test Cases** | **38** | Test Cases | PostgreSQL 15.19 in Docker |
| **Overall Execution Correctness** | **95.8% (23 / 24)** | Accuracy | Docker sandboxes (4 languages) |
| **C++ Execution Correctness** | **100.0% (6 / 6)** | Accuracy | `gcc:latest` container |
| **Python Execution Correctness** | **100.0% (6 / 6)** | Accuracy | `python:3.10-slim` container |
| **Java Execution Correctness** | **100.0% (6 / 6)** | Accuracy | `eclipse-temurin:17` container |
| **Python Warm Latency (Median)** | **3,748** | ms | AMD Ryzen 5 3500U, 2 testcases |
| **C Warm Latency (Median)** | **4,798** | ms | AMD Ryzen 5 3500U, 2 testcases |
| **C++ Warm Latency (Median)** | **6,287** | ms | AMD Ryzen 5 3500U, 2 testcases |
| **Java Warm Latency (Median)** | **6,728** | ms | AMD Ryzen 5 3500U, 2 testcases |
| **Queue Max Concurrency Cap** | **8** | Workers | Auto-scaled from 8 logical cores |
| **1-Job Batch Duration** | **11,197** | ms | AMD Ryzen 5 3500U (0 failures) |
| **3-Job Batch Duration** | **24,672** | ms | AMD Ryzen 5 3500U (0 failures) |
| **5-Job Batch Duration** | **34,554** | ms | AMD Ryzen 5 3500U (0 failures) |
| **10-Job Batch Duration** | **177,098** | ms | AMD Ryzen 5 3500U (4 timeout fails) |
| **Login Page Response Time** | **95** | ms | Next.js dev server on localhost |
| **Analytics API Response Time** | **108** | ms | Next.js dev server on localhost |
| **Attempts API Response Time** | **53** | ms | Next.js dev server on localhost |
| **Execution Memory Limit** | **256** | MB | Hard limit (`--memory 256m`) |
| **Execution CPU Limit** | **1.0** | CPU | Hard limit (`--cpus 1`) |
| **Execution Run Timeout** | **5,000** | ms | Node child_process timeout |
| **Compilation Timeout** | **15,000** | ms | Node child_process timeout |
| **Heartbeat Interval** | **15** | seconds | Student browser polling loop |
| **Tab Switch Lockout Threshold** | **3** | switches | Exam anti-cheat integrity trigger |
| **Attendance Threshold** | **75.0** | % | Minimum attendance requirement |

---

### (b) Audit of Items Marked FAILED, PARTIAL, or NOT RUN

| Task Item | Status | Detailed Technical Reason |
| :--- | :---: | :--- |
| **Task T1 (C Program 1)** | `FAILED` | First execution after Docker startup exceeded the 5,000 ms container spin-up timeout on cold start (14,051 ms elapsed). Runs 2 and 3 executed warm and passed 100%. |
| **Task T4 (10 Simultaneous Runs)** | `PARTIAL` | 6 of 10 runs passed; 4 failed due to host CPU saturation causing gcc compilation to exceed the 15,000 ms timeout. Confirms scalability limit on 8 GB / 4-core hardware. |
| **Task T6(b) (Live Gemini Inference)** | `PARTIAL` | API key configured in `.env` and sent to Google API, but Google returned HTTP 403 `PERMISSION_DENIED` ("free tier not available; billing activation required"). Server safely fell back to deterministic offline assistant without crashing. |
| **Task T8(b) (Server-Side Hidden Test Redaction)** | `NOT RUN` | Code remediation diff prepared and verified, but not committed or applied pending explicit user approval per Rule S3. |
| **Task T10 (Field User Testing)** | `NOT RUN` | Complete 20-minute user testing plan and SUS instrument authored; pilot execution awaiting scheduling with human participants. |

---

### (c) Top 10 Claims to Spot-Check by Hand

1. **Hidden Test Cases Exposed Over Network**:
   - *Where to check*: Open Chrome DevTools -> Network tab -> submit code on `/student/dashboard` -> inspect response of `POST /api/student/attempts`. Confirm `executionResult.testResults` contains `input` and `expectedOutput` strings for hidden test cases ([`src/app/api/student/attempts/route.ts#L125-L129`](file:///c:/Users/Admin/Desktop/LabOS/src/app/api/student/attempts/route.ts#L125-L129)).
2. **Simulated Memory Consumption**:
   - *Where to check*: Open [`src/lib/executionEngine.ts#L57`](file:///c:/Users/Admin/Desktop/LabOS/src/lib/executionEngine.ts#L57). Confirm line reads `const memoryUsed = Math.floor(Math.random() * 50) + 12;`.
3. **Plagiarism Algorithm Uses Regex, Not Compiler AST**:
   - *Where to check*: Open [`src/lib/plagiarism.ts#L16-L55`](file:///c:/Users/Admin/Desktop/LabOS/src/lib/plagiarism.ts#L16-L55). Confirm tokenization replaces keywords with `TOK_KEY` and variables with `VAR` using regex replacement before calculating 4-gram Jaccard similarity.
4. **Latest Attempt Score Overwrite (Not Best Score)**:
   - *Where to check*: Open [`src/app/api/student/attempts/route.ts#L106-L123`](file:///c:/Users/Admin/Desktop/LabOS/src/app/api/student/attempts/route.ts#L106-L123). Confirm `Submission.totalScore` is unconditionally updated with the current attempt score.
5. **Sandboxed Network Blocking**:
   - *Where to check*: Open [`src/lib/executionEngine.ts#L148`](file:///c:/Users/Admin/Desktop/LabOS/src/lib/executionEngine.ts#L148). Confirm `docker run` flags include `--network none`, verified by `E4_Python_NetworkAccess` throwing `Errno -3`.
6. **Container Ephemeral Root User**:
   - *Where to check*: Open [`src/lib/executionEngine.ts#L146-L155`](file:///c:/Users/Admin/Desktop/LabOS/src/lib/executionEngine.ts#L146-L155). Confirm no `--user` flag is passed; code writes to `/root/` succeed inside container layer but do not persist to host.
7. **Queue Concurrency Cap Derived from Host CPUs**:
   - *Where to check*: Open [`src/lib/executionQueue.ts#L29-L30`](file:///c:/Users/Admin/Desktop/LabOS/src/lib/executionQueue.ts#L29-L30). Confirm `this.maxConcurrency = Math.min(Math.max(cpus, 2), 8);`.
8. **Live User Cohort in PostgreSQL**:
   - *Where to check*: Run `npx tsx research_eval/check_db_connectivity.ts`. Confirm live PostgreSQL database contains 322 students, 4 faculty, 1 admin (327 users total).
9. **Whitespace-Tolerant Trimming**:
   - *Where to check*: Open [`src/lib/executionEngine.ts#L161`](file:///c:/Users/Admin/Desktop/LabOS/src/lib/executionEngine.ts#L161) and `L178`. Confirm `actualOutput = (res.stdout || '').trim();` and `actualOutput === tc.expectedOutput.trim();`.
10. **Tab-Switch Penalty Lockout Rule**:
    - *Where to check*: Open [`src/app/api/student/attendance/route.ts#L65-L85`](file:///c:/Users/Admin/Desktop/LabOS/src/app/api/student/attendance/route.ts#L65-L85). Confirm 3 tab switches updates `isLocked: true` and triggers a faculty notification.

---

### (d) List of Evaluation Files Created & Removal Instructions

All evaluation artifacts and benchmark scripts were strictly created inside `research_eval/` per Safety Rule S2:

1. `research_eval/research_results.md`: Complete empirical verification log.
2. `research_eval/t1_correctness_results.json`: Raw results for all 24 correctness benchmark runs.
3. `research_eval/t2_edge_case_results.json`: Raw telemetry for 12 sandbox security tests.
4. `research_eval/t3_timing_results.json`: Raw latency samples for 80 execution runs across 4 languages.
5. `research_eval/t4_concurrency_results.json`: Concurrency benchmark metrics across 1, 3, 5, and 10 parallel jobs.
6. `research_eval/t5_response_times.json`: HTTP latency samples across 5 core routes.
7. `research_eval/t6_feedback_results.json`: Complete text responses from execution engine suggestions and chat assistant.
8. `research_eval/check_db_connectivity.ts`: Read-only Prisma database verification script.
9. `research_eval/check_db_info.py` & `research_eval/check_env.py`: Environment check utilities.
10. `research_eval/run_task_t1.ts` to `run_task_t6.ts`: TypeScript benchmark harnesses.
11. `research_eval/seed_demo_data.ts` & `cleanup_demo_data.ts`: Safe demo data harnesses.

#### How to Delete All Created Evaluation Files:
To clean up all evaluation files at any time, run:
```powershell
Remove-Item -Recurse -Force research_eval
```
"""

with open('research_eval/research_results.md', 'a', encoding='utf-8') as f:
    f.write(md_out)

print("Successfully appended Tasks T9, T10, and Closing Syntheses to research_eval/research_results.md!")
