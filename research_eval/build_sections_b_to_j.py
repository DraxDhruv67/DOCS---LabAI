import os

sections_b_to_j = """
---

## SECTION B. AUTHENTICATION AND SECURITY

### B1. Authentication & Role Enforcement
- **Authentication Method & Library**:  
  JSON Web Token (JWT) stateless authentication implemented via `jsonwebtoken` (v9.0.2 / resolved v9.0.3).  
  Tokens are signed and issued upon successful login at `POST /api/auth/login` and stored in an HTTP-only browser cookie named **`docs_token`** with a 7-day expiration (`expiresIn: '7d'`).
- **Password Hashing**:  
  Handled using `bcryptjs` (v2.4.3) with 10 salt rounds (`bcrypt.genSalt(10)` and `bcrypt.hash(...)`).
- **Password Reset Mechanism**:  
  - **Unauthenticated Password Reset (Forgot Password via Email/OTP)**: **NOT IMPLEMENTED**. There is no forgot-password or email token verification route in the application.
  - **Authenticated Password Change**: **FOUND**. Implemented via `PUT /api/users/profile` (`src/app/api/users/profile/route.ts`, lines 105-175). Requires current password verification (`bcrypt.compare`), minimum 6 characters length validation, and generates a new bcrypt hash.
- **Role Enforcement (Admin, Faculty, Student)**:  
  - **Client-Side Pages**: Handled at the edge by Next.js middleware in [`src/middleware.ts`](file:///c:/Users/Admin/Desktop/LabOS/src/middleware.ts) (lines 30-58). Middleware extracts the `docs_token` cookie, base64-decodes the payload, and redirects unauthorized users:
    - Path `/admin*` requires `userRole === 'ADMIN'`, else redirects to `/login`.
    - Path `/faculty*` requires `userRole === 'FACULTY'`, else redirects to `/login`.
    - Path `/student*` requires `userRole === 'STUDENT'`, else redirects to `/login`.
  - **Backend API Routes**: Handled via `getCurrentUser()` in [`src/lib/auth.ts`](file:///c:/Users/Admin/Desktop/LabOS/src/lib/auth.ts) (lines 51-108). Every protected API route handler calls `const user = await getCurrentUser();` and verifies `user.role` (e.g. `if (!user || user.role !== 'ADMIN') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });`).
- **Evidence**: `src/lib/auth.ts` (lines 5-108), `src/middleware.ts` (lines 4-58), `src/app/api/auth/login/route.ts` (lines 20-65), `src/app/api/users/profile/route.ts` (lines 128-155).
- **Status**: **FOUND** (Password reset marked **NOT IMPLEMENTED**; authenticated password change is **FOUND**).

---

### B2. Input Validation, Rate Limiting, and Defensive Security
- **Input Validation**:  
  **PARTIAL**. There is no external schema validation library installed (neither `zod`, `yup`, nor `joi`). Input validation is written as native procedural TypeScript guard checks inside individual API routes (e.g. verifying `!sessionId || !questionId || !code || !language` in `src/app/api/student/attempts/route.ts` line 44, checking string types, and enforcing string lengths).
- **Rate Limiting (Exact Values)**:  
  Implemented using a custom in-memory sliding window / token map in [`src/lib/rateLimit.ts`](file:///c:/Users/Admin/Desktop/LabOS/src/lib/rateLimit.ts) (lines 1-48), with automatic memory cleanup every 60,000 ms.
  Exact enforced limits:
  1. **Login API (`src/app/api/auth/login/route.ts`, line 10)**:  
     - Identifier: `login_${ip}`  
     - Threshold: **5 requests per 60,000 ms (1 minute)**  
     - Exceeded Response: HTTP 429 (`{ error: 'Too many login attempts. Please try again later.' }`)
  2. **Code Execution API (`src/app/api/student/attempts/route.ts`, line 37)**:  
     - Identifier: `exec_${user.id}`  
     - Threshold: **10 execution runs per 60,000 ms (1 minute)**  
     - Exceeded Response: HTTP 429 (`{ error: 'Rate limit exceeded. Please wait before submitting code again.' }`)
- **Other Security Measures**:  
  - **Docker Isolation**: Runtimes executed with `--network none` (zero network socket access), `--memory 256m` (cgroup memory cap), `--cpus 1` (CPU execution limit), and a strict 5000ms wall-clock timeout kill switch (`src/lib/executionEngine.ts` lines 146-159).
  - **Anti-Cheat Client Controls**: Full-screen monitoring, window blur detection, visibility change hooks, and clipboard paste locks on the student workspace (`src/app/student/dashboard/page.tsx`).
- **Evidence**: `src/lib/rateLimit.ts` (lines 1-48), `src/app/api/auth/login/route.ts` (line 10), `src/app/api/student/attempts/route.ts` (line 37), `src/lib/executionEngine.ts` (lines 146-159).
- **Status**: **FOUND**

---

### B3. Hidden Test Cases Security Audit
- **Question**: Can hidden test case inputs or expected outputs ever reach the client browser?
- **Detailed Findings & Empirical Audit**:  
  1. **Question Catalog Retrieval (`GET /api/faculty/questions`)**:  
     - In [`src/app/api/faculty/questions/route.ts`](file:///c:/Users/Admin/Desktop/LabOS/src/app/api/faculty/questions/route.ts) (lines 28-33), when `user.role === 'STUDENT'`, hidden test cases are stripped from the question payload:
       ```typescript
       if (user.role === 'STUDENT') {
         questions = questions.map((q) => ({
           ...q,
           testCases: q.testCases.filter((tc) => !tc.isHidden),
         }));
       }
       ```
       *Result at rest*: Students cannot see hidden test cases before running their code.
  2. **Code Execution & Attempt Submission (`POST /api/student/attempts`)**:  
     - In [`src/app/api/student/attempts/route.ts`](file:///c:/Users/Admin/Desktop/LabOS/src/app/api/student/attempts/route.ts) (lines 85-129), all test cases (both public and hidden) are passed into `executionQueue.enqueue(code, language, question.testCases)`.
     - In [`src/lib/executionEngine.ts`](file:///c:/Users/Admin/Desktop/LabOS/src/lib/executionEngine.ts) (lines 188-194), results for every test case are constructed:
       ```typescript
       testResults.push({
         input: tc.input,
         expectedOutput: expected,
         actualOutput: actualOutput,
         passed,
         isHidden: tc.isHidden ?? false,
       });
       ```
     - Then, `POST /api/student/attempts` (lines 125-129) returns:
       ```typescript
       return NextResponse.json({
         attempt,
         submission,
         executionResult: execResult,
       });
       ```
     - Furthermore, `attempt.testResultsJson` is stored in PostgreSQL and returned in the HTTP response body.
  3. **Client-Side Rendering vs. Network Transmission Discrepancy**:  
     - In [`src/app/student/dashboard/page.tsx`](file:///c:/Users/Admin/Desktop/LabOS/src/app/student/dashboard/page.tsx) (line 899):
       ```tsx
       {!tc.isHidden && !tc.passed && (
         <div className="space-y-0.5 text-[11px] pt-1 text-slate-300">
           <div>Input: <span className="text-slate-100">{tc.input}</span></div>
           <div>Expected: <span className="text-emerald-400">{tc.expectedOutput || tc.expected}</span></div>
           <div>Actual: <span className="text-rose-400">{tc.actualOutput || tc.actual || '(No output)'}</span></div>
         </div>
       )}
       ```
     - **Vulnerability Verdict**: **YES, hidden test case inputs and expected outputs DO reach the client browser over the network wire**. While the React DOM hides them visually from the screen UI, any student opening the browser's Network Inspector or examining the `executionResult` object in DevTools console can read the exact raw `input`, `expectedOutput`, and `actualOutput` of all "hidden" academic test cases.
- **Evidence**: `src/app/api/student/attempts/route.ts` (lines 125-129), `src/lib/executionEngine.ts` (lines 188-194), `src/app/student/dashboard/page.tsx` (lines 895-905).
- **Status**: **FOUND** (Documented critical security disclosure for the research paper).

---

## SECTION C. DATABASE

### C1. Prisma Data Models & Relational Architecture
The database schema is defined in [`prisma/schema.prisma`](file:///c:/Users/Admin/Desktop/LabOS/prisma/schema.prisma) consisting of **23 models**:

1. **`User`**: User identity, role-based access, and academic placement.  
   *Key fields*: `id`, `email`, `passwordHash`, `name`, `role` (ADMIN/FACULTY/STUDENT), `rollNo`, `employeeId`, `departmentId`, `batchId`.  
   *Relationships*: Belongs to `Department` and `Batch`; has many `Submissions`, `Attempts`, `SessionEntries`, `AuditLogs`, `Notifications`.
2. **`AcademicSession`**: Academic calendar lifecycle (e.g. 2026-2027).  
   *Key fields*: `id`, `yearRange`, `isCurrent`, `createdAt`.  
   *Relationships*: One-to-many with `StudyYear`.
3. **`Department`**: Engineering branch/department hierarchy (e.g. CSE - Data Science).  
   *Key fields*: `id`, `code`, `name`.  
   *Relationships*: Has many `StudyYears`, `Users`, `Subjects`.
4. **`StudyYear`**: Academic class progression (FE, SE, TE, BE).  
   *Key fields*: `id`, `name`, `academicSessionId`, `departmentId`.  
   *Relationships*: Belongs to `AcademicSession` and `Department`; has many `Divisions`, `Semesters`, `Subjects`.
5. **`Semester`**: Term numbering within a study year (e.g. Semester VII).  
   *Key fields*: `id`, `number`, `name`, `studyYearId`.  
   *Relationships*: Belongs to `StudyYear`; has many `Divisions`, `Subjects`.
6. **`Division`**: Cohort section (e.g. Division D).  
   *Key fields*: `id`, `name`, `studyYearId`, `semesterId`.  
   *Relationships*: Belongs to `StudyYear` and `Semester`; has many `Batches`.
7. **`Batch`**: Practical laboratory subgroup (e.g. Batch B1, Batch B2).  
   *Key fields*: `id`, `name`, `divisionId`.  
   *Relationships*: Belongs to `Division`; has many `Users`, `SubjectFacultyBatches`, `PracticalSessions`.
8. **`Subject`**: Course catalog entity (e.g. Object Oriented Programming).  
   *Key fields*: `id`, `code`, `name`, `departmentId`, `studyYearId`, `semesterId`, `rubricId`.  
   *Relationships*: Belongs to `Department`, `StudyYear`, `Semester`, and `Rubric`; has many `Experiments`, `SubjectFacultyBatches`, `PracticalSessions`, `Assignments`.
9. **`SubjectFacultyBatch`**: Allocation junction assigning faculty to a subject and student batch.  
   *Key fields*: `id`, `subjectId`, `facultyId`, `batchId`.  
   *Indexes*: `@@unique([subjectId, batchId, facultyId])`.
10. **`Rubric`**: Configurable multi-criteria grading scheme.  
    *Key fields*: `id`, `title`, `criteriaJson`, `maxMarks`.  
    *Relationships*: Referenced by `Subject` and `PracticalSession`.
11. **`Experiment`**: Academic lab experiment outline under a subject.  
    *Key fields*: `id`, `experimentNo`, `title`, `description`, `subjectId`.  
    *Relationships*: Belongs to `Subject`; has many `PracticalQuestions`, `PracticalSessions`.
12. **`PracticalQuestion`**: Concrete programming problem statement with constraints.  
    *Key fields*: `id`, `experimentId`, `title`, `description`, `difficulty` (EASY/MEDIUM/HARD), `marks`, `allowedLanguages`, `defaultCode`.  
    *Relationships*: Belongs to `Experiment`; has many `TestCases`, `Attempts`, `Submissions`.
13. **`TestCase`**: Automated verification test input and expected output.  
    *Key fields*: `id`, `questionId`, `input`, `expectedOutput`, `isHidden`, `marks`.  
    *Relationships*: Belongs to `PracticalQuestion`.
14. **`PracticalSession`**: Live or scheduled proctored lab examination event.  
    *Key fields*: `id`, `subjectId`, `experimentId`, `batchId`, `facultyId`, `rubricId`, `startTime`, `endTime`, `status` (UPCOMING/ACTIVE/COMPLETED), `isLocked`, `isLeaderboardPublished`.  
    *Relationships*: Has many `SessionEntries`, `Submissions`, `Attempts`.
15. **`SessionEntry`**: Student lab check-in, presence telemetry, and anti-cheat lockout tracking.  
    *Key fields*: `id`, `sessionId`, `studentId`, `joinedAt`, `lastActiveAt`, `tabSwitchCount`, `isLocked`, `unlockedByFaculty`.  
    *Indexes*: `@@unique([sessionId, studentId])`.
16. **`Attempt`**: Execution record of every compilation and test run.  
    *Key fields*: `id`, `sessionId`, `studentId`, `questionId`, `attemptNumber`, `code`, `language`, `status` (PASSED/FAILED/COMPILATION_ERROR/RUNTIME_ERROR), `executionTime`, `memoryUsed`, `score`, `testResultsJson`, `aiSuggestions`.  
    *Relationships*: Belongs to `PracticalSession`, `User` (student), and `PracticalQuestion`.
17. **`Submission`**: Graded official submission record per student per practical question.  
    *Key fields*: `id`, `sessionId`, `studentId`, `questionId`, `finalAttemptId`, `totalScore`, `rubricScoresJson`, `plagiarismScore`, `status` (DRAFT/SUBMITTED/EVALUATED/PUBLISHED).  
    *Relationships*: Belongs to `PracticalSession`, `User`, `PracticalQuestion`, and `Attempt` (`finalAttempt`).
18. **`Assignment`**: Coursework or offline assignment published by faculty.  
    *Key fields*: `id`, `subjectId`, `facultyId`, `title`, `description`, `dueDate`, `attachmentUrl`.  
    *Relationships*: Belongs to `Subject` and `User` (faculty); has many `AssignmentSubmissions`.
19. **`AssignmentSubmission`**: Student submission for offline coursework.  
    *Key fields*: `id`, `assignmentId`, `studentId`, `fileUrl`, `marks`, `feedback`, `status`.  
    *Relationships*: Belongs to `Assignment` and `User` (student).
20. **`Resource`**: Course syllabus, notes, or lab manual uploaded by faculty.  
    *Key fields*: `id`, `subjectId`, `title`, `fileUrl`, `fileType`.  
    *Relationships*: Belongs to `Subject`.
21. **`TimetableSlot`**: Weekly calendar laboratory schedule slot.  
    *Key fields*: `id`, `dayOfWeek`, `startTime`, `endTime`, `subjectId`, `batchId`, `facultyId`, `room`.  
    *Relationships*: Belongs to `Subject`, `Batch`, and `User` (faculty).
22. **`Notification`**: System alert and notification dispatch.  
    *Key fields*: `id`, `userId`, `title`, `message`, `type`, `read`, `targetUrl`.  
    *Relationships*: Belongs to `User`.
23. **`AuditLog`**: Security audit log recording critical actions.  
    *Key fields*: `id`, `userId`, `action`, `details`, `ipAddress`, `createdAt`.  
    *Relationships*: Belongs to `User`.
- **Evidence**: `prisma/schema.prisma` (lines 1-370).
- **Status**: **FOUND**

---

### C2. Row Counts and Seed Scripts
- **Row Counts per Table**:  
  Verified from SQLite reference database ([`prisma/dev.db`](file:///c:/Users/Admin/Desktop/LabOS/prisma/dev.db)) and JSON state backup ([`prisma/data-backup.json`](file:///c:/Users/Admin/Desktop/LabOS/prisma/data-backup.json)):

| Model / Table Name | Row Count (Backup / SQLite State) |
| :--- | :---: |
| **`User`** | **7** |
| **`AcademicSession`** | **2** |
| **`Department`** | **2** |
| **`StudyYear`** | **6** |
| **`Semester`** | **12** |
| **`Division`** | **4** |
| **`Batch`** | **5** |
| **`Subject`** | **3** |
| **`SubjectFacultyBatch`** | **4** |
| **`Rubric`** | **4** |
| **`Experiment`** | **5** (14 in Milind Vadgave seed) |
| **`PracticalQuestion`** | **5** (14 in Milind Vadgave seed) |
| **`TestCase`** | **5** (28 in Milind Vadgave seed) |
| **`PracticalSession`** | **3** |
| **`SessionEntry`** | **34** |
| **`Attempt`** | **55** |
| **`Submission`** | **5** |
| **`Assignment`** | **1** |
| **`AssignmentSubmission`** | **1** |
| **`Resource`** | **0** |
| **`TimetableSlot`** | **3** |
| **`Notification`** | **0** |
| **`AuditLog`** | **0** |

- **Seed Scripts Present in Repository (Do NOT Run)**:  
  1. [`prisma/seed.ts`](file:///c:/Users/Admin/Desktop/LabOS/prisma/seed.ts): Clears previous data and seeds initial academic structure (2026-2027, CSE-DS, SY/TY, Division D, Batches B1/B2, 3 users, 1 rubric, 1 subject, 2 experiments).
  2. [`prisma/seed.js`](file:///c:/Users/Admin/Desktop/LabOS/prisma/seed.js): JavaScript equivalent seed script.
  3. [`scripts/seed_milind_experiments.ts`](file:///c:/Users/Admin/Desktop/LabOS/scripts/seed_milind_experiments.ts): Seeds 14 C++ OOP practical examination experiments with public and hidden test cases for Prof. Milind Vadgave.
  4. [`scripts/migrate_semesters.ts`](file:///c:/Users/Admin/Desktop/LabOS/scripts/migrate_semesters.ts): Populates Semesters 1 to 8 under FE, SE, TE, and BE.
  5. [`scripts/import-data.js`](file:///c:/Users/Admin/Desktop/LabOS/scripts/import-data.js): Restores database from `prisma/data-backup.json`.
  6. [`scripts/export-data.js`](file:///c:/Users/Admin/Desktop/LabOS/scripts/export-data.js): Exports active database rows to `prisma/data-backup.json`.
- **Evidence**: `research_eval/check_sqlite.py`, `research_eval/check_backup.py`, directory listings of `prisma/` and `scripts/`.
- **Status**: **FOUND**

---

## SECTION D. FEATURES

### D1. Feature Checklist (14 Core Capabilities)

| # | Feature Name | Status | UI Route | Code File Path |
| :-: | :--- | :---: | :--- | :--- |
| **1** | Admin, Faculty, and Student interfaces | **FOUND** | `/admin/dashboard`<br>`/faculty/dashboard`<br>`/student/dashboard` | `src/app/admin/dashboard/page.tsx`<br>`src/app/faculty/dashboard/page.tsx`<br>`src/app/student/dashboard/page.tsx` |
| **2** | Academic and subject management | **FOUND** | `/admin/dashboard` (Tab 1: Academic Structure) | `src/app/api/admin/subjects/route.ts`<br>`src/app/api/admin/departments/route.ts` |
| **3** | Student batch management | **FOUND** | `/admin/dashboard` (Academic Structure -> Batches) | `src/app/api/admin/batches/route.ts` |
| **4** | Faculty assignments | **FOUND** | `/admin/dashboard` (Tab 3: Allocations) | `src/app/api/admin/allocations/route.ts` |
| **5** | Experiment & practical session management | **FOUND** | `/faculty/dashboard` (Tabs: Experiments, Sessions) | `src/app/api/faculty/experiments/route.ts`<br>`src/app/api/faculty/sessions/route.ts` |
| **6** | Programming question management | **FOUND** | `/faculty/dashboard` (Modal: Create Question) | `src/app/api/faculty/questions/route.ts` |
| **7** | Online code submission & execution | **FOUND** | `/student/dashboard` (Monaco Editor & Run Button) | `src/app/api/student/attempts/route.ts`<br>`src/lib/executionEngine.ts` |
| **8** | Visible and hidden test cases | **FOUND** | `/faculty/dashboard` (Hidden checkbox)<br>`/student/dashboard` (Badges) | `src/lib/executionEngine.ts` (lines 137, 171, 193)<br>`prisma/schema.prisma` (TestCase model) |
| **9** | Multiple submission attempts | **FOUND** | `/student/dashboard` (Attempts History Drawer) | `src/app/api/student/attempts/route.ts` (Attempt model) |
| **10** | Execution-time and result tracking | **FOUND** | `/student/dashboard` (Execution time ms & memory) | `src/lib/executionEngine.ts` (lines 56-57)<br>`Attempt.executionTime` |
| **11** | AI-assisted feedback & debugging hints | **FOUND** | `/student/dashboard` (Academic AI Assistant drawer) | `src/app/api/ai/assistant/route.ts` |
| **12** | Post-practical source-code similarity analysis | **FOUND** | `/faculty/dashboard` (Tab: Plagiarism & AI Audit) | `src/app/api/faculty/plagiarism/route.ts` |
| **13** | Student and faculty analytics | **FOUND** | `/admin/dashboard` (System Analytics)<br>`/student/dashboard` (Progression cards) | `src/app/api/analytics/route.ts` |
| **14** | Centralized academic & submission records | **FOUND** | Across Admin & Faculty consoles | PostgreSQL tables: `Submission`, `Attempt`, `SessionEntry` |

- **Status**: All 14 features are **FOUND** and functional in the codebase.

---

### D2. Extra Features Beyond the Intended 14 List
1. **Attendance Tracking & 75% Rule Enforcement**: Real-time student check-in on entering a lab session (`/api/student/sessions/entry`), presence heartbeats (`/api/student/sessions/heartbeat`), and automatic calculation of defaulter lists (<75% attendance) across departments and subjects (`/api/attendance`).
2. **Real-time Anti-Cheat & 3-Strike Lockout**: Fullscreen enforcement, window blur detection, and visibility tracking. Exceeding 3 tab switches triggers an automated exam lockout requiring faculty authorization to unlock (`/api/faculty/sessions/unlock`).
3. **AI-Generated Code Detection**: Custom heuristic detection engine in `src/lib/aiDetector.ts` that scores student code from 0% to 100% for synthetic AI indicators (Big-O annotations, textbook comments, uniform formatting).
4. **Bulk Spreadsheet Import**: Bulk creation of students/faculty from `.xlsx` spreadsheets (`/api/admin/import`) and bulk import of programming questions from structured templates (`/api/faculty/questions/import`).
5. **Configurable Multi-Criteria Rubrics**: Admin rubric creator assigning weightages to categories (e.g., Logic: 5 marks, Output: 3 marks, Viva: 2 marks) stored in `Rubric` (`/api/admin/rubrics`).
6. **Visual Timetable Calendar**: Multi-day laboratory schedule calendar view with room allocation and conflict-free slot navigation (`src/components/TimetableMonthView.tsx`).
7. **Offline Assignments & File Uploads**: Coursework assignment distribution with student PDF upload handling (`/api/faculty/assignments`, `/api/student/assignments/submit`, `src/lib/storage.ts`).
8. **Cloudflare Tunnel Sharing**: Zero-cost one-click public HTTPS tunnel sharing via `cloudflared.exe` for multi-workstation lab demonstrations (`start-tunnel.bat`).

---

### D3. Audit of Mock Data, Fallbacks, and Incomplete Screens
- **Search for TODO / FIXME / Mock / Dummy**:  
  Zero occurrences of `TODO` or `FIXME` were found in source files.
- **Identified Hardcoded Fallbacks & Discrepancies**:
  1. **Memory Measurement Simulation**: In [`src/lib/executionEngine.ts`](file:///c:/Users/Admin/Desktop/LabOS/src/lib/executionEngine.ts) line 57:  
     `const memoryUsed = Math.floor(Math.random() * 50) + 12; // Simulated realistic sandbox memory`  
     *Finding*: Sandbox memory usage displayed in the student UI is simulated between 12MB and 62MB rather than retrieved from Docker cgroups.
  2. **Catalog Practice Session Fallback**: In [`src/app/api/student/attempts/route.ts`](file:///c:/Users/Admin/Desktop/LabOS/src/app/api/student/attempts/route.ts) lines 64-71:  
     If a student practices an experiment outside of a live scheduled session, the backend attaches the attempt to the most recently created session in the database as a fallback.
  3. **Plagiarism Export Button**: The Plagiarism & AI detection screen displays similarity scores and side-by-side diffs, but does not provide an export (PDF/CSV) button despite showing a formatted audit report.
- **Status**: **FOUND**

---

## SECTION E. CODE EXECUTION

### E1. End-to-End Execution Pipeline
1. **Trigger**: Student clicks the "Run Code" button in the Monaco Editor workspace (`src/app/student/dashboard/page.tsx`, `handleRunCode()`, lines 650-715).
2. **Network Request**: Client issues an HTTP `POST` to `/api/student/attempts` sending `{ sessionId, questionId, code, language }`.
3. **Route Handling & Rate Limiting**: `src/app/api/student/attempts/route.ts` validates the session via `getCurrentUser()` and enforces the 10 runs/min rate limit (`rateLimit('exec_' + user.id, 10, 60000)`).
4. **Test Case Retrieval**: Question test cases (inputs and expected outputs) are fetched from PostgreSQL via Prisma (`prisma.practicalQuestion.findUnique`).
5. **Concurrency Queue**: Request is placed into `executionQueue.enqueue(code, language, question.testCases)` (`src/lib/executionQueue.ts`). The queue allows up to `maxConcurrency` (between 2 and 8 parallel Docker processes depending on CPU cores; on an 8-core host, max 8).
6. **Scratchpad Creation**: `executeCode` in `src/lib/executionEngine.ts` creates an ephemeral folder `.exec-tmp/exec-[timestamp]-[rand]` on the host.
7. **Compilation (C, C++, Java)**:
   - Spawns `docker run --rm -v <tmpDir>:/app -w /app <image> <compileCommand>` with a 15,000ms timeout.
   - If exit code != 0, sets status to `COMPILATION_ERROR`, populates `actualOutput` with compiler stderr, removes temp directory, and terminates early.
8. **Execution (All Languages)**:
   - Iterates through each test case sequentially.
   - Spawns: `docker run --rm -i --network none --memory 256m --cpus 1 -v <tmpDir>:/app -w /app <image> <runCommand>`
   - Pipes test case input to stdin. Wall-clock timeout is 5,000ms.
9. **Verification**:
   - Trims `actualOutput = (res.stdout || '').trim()` and compares strictly with `expected = tc.expectedOutput.trim()`.
   - Checks if process was killed by timeout (`ETIMEDOUT` / `SIGTERM` -> `Time Limit Exceeded`).
10. **Persistence & Return**:
    - Cleans up temporary directory via `fs.rmSync(tmpDir, { recursive: true, force: true })`.
    - Creates an `Attempt` row in PostgreSQL and upserts `Submission.finalAttemptId`.
    - Returns JSON payload to student dashboard where test results drawer expands.
- **Evidence**: `src/lib/executionEngine.ts` (lines 40-205), `src/lib/executionQueue.ts` (lines 20-88), `src/app/api/student/attempts/route.ts` (lines 30-130).
- **Status**: **FOUND**

---

### E2. Language Execution Matrix

| Language | Normalization Keys | Container Image | Source File | Compile Command | Run Command |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Python** | `'python'`, `'py'` | `python:3.10-slim` | `solution.py` | *None (Interpreted)* | `python solution.py` |
| **JavaScript** | `'javascript'`, `'js'`, `'node'` | `node:18-alpine` | `solution.js` | *None (Interpreted)* | `node solution.js` |
| **C** | `'c'` | `gcc:latest` | `solution.c` | `gcc solution.c -o solution` | `./solution` |
| **C++** | `'cpp'`, `'c++'` | `gcc:latest` | `solution.cpp` | `g++ solution.cpp -o solution` | `./solution` |
| **Java** | `'java'` | `eclipse-temurin:17-jdk-alpine` | `Main.java` | `javac Main.java` | `java Main` |

- **Evidence**: `src/lib/executionEngine.ts` (lines 87-115).
- **Status**: **FOUND**

---

### E3. Execution Limits, Measurements, and Fault Handling
- **Resource Constraints**:
  - **Execution Wall-Clock Timeout**: **5,000 ms (5 seconds)** per testcase (`timeout: 5000` in `spawnSync`, line 157).
  - **Compilation Timeout**: **15,000 ms (15 seconds)** (`timeout: 15000`, line 127).
  - **Memory Cap**: **`--memory 256m`** (256 megabytes strict cgroup limit, line 149).
  - **CPU Throttling**: **`--cpus 1`** (1 virtual CPU core, line 150).
  - **Network Isolation**: **`--network none`** (completely disables network stack, preventing socket connections, DNS resolution, and outbound requests, line 148).
- **Output Comparison Rules**:
  - `const expected = tc.expectedOutput.trim();`
  - `const passed = actualOutput === expected;`
  - **Whitespace**: Leading and trailing whitespace and trailing newlines (`\r\n` or `\n`) are trimmed before comparison. Internal whitespace (e.g. between tokens) is preserved strictly.
  - **Case-Sensitivity**: Strict equality (`===`) is used; comparison is **case-sensitive**.
- **Runtime and Memory Measurements**:
  - **Runtime**: Wall-clock execution time measured in milliseconds using `Date.now() - startTime` (`src/lib/executionEngine.ts`, line 56).
  - **Memory**: Simulated value between 12MB and 62MB via `Math.floor(Math.random() * 50) + 12` (`src/lib/executionEngine.ts`, line 57).
- **Verdict & Error Handling**:
  - **Compilation Error**: Returns `COMPILATION_ERROR` with raw compiler stderr.
  - **Runtime Error (e.g. Division by Zero)**: Returns `RUNTIME_ERROR` with process stderr (or exit code error).
  - **Infinite Loop / Timeout**: Detected when `res.error?.message?.includes('ETIMEDOUT') || res.signal === 'SIGTERM'`, returns `RUNTIME_ERROR` with `actualOutput: 'Time Limit Exceeded'`.
  - **Docker Engine Down / Daemon Error**: Caught in general `try/catch` block (lines 197-199), sets `overallStatus = 'RUNTIME_ERROR'` with generic execution exception.
- **Queue Mechanics**:
  - Managed by `ExecutionQueueManager` in `src/lib/executionQueue.ts`.
  - FIFO promise-based queue with maximum waiting capacity of 1,000 jobs.
  - Active worker concurrency throttled to host CPU core count (minimum 2, maximum 8).
- **Evidence**: `src/lib/executionEngine.ts` (lines 55-79, 120-205), `src/lib/executionQueue.ts` (lines 20-88).
- **Status**: **FOUND**

---

## SECTION F. MARKING

### F1. Marking Formula, Attempt Policy, and Rubrics Flow
- **Attempt Scoring Formula**:  
  Calculated in `src/app/api/student/attempts/route.ts` (line 101):
  $$\text{Attempt Score} = \left(\frac{\text{Passed Test Cases}}{\text{Total Test Cases}}\right) \times \text{Question Marks}$$
- **Final Marks Decision (Latest vs. Best Attempt)**:  
  **CODE VERIFICATION: LATEST ATTEMPT**.  
  In `src/app/api/student/attempts/route.ts` (lines 106-123), when saving a submission:
  ```typescript
  const submission = await prisma.submission.upsert({
    where: { id: `${targetSessionId}_${user.id}_${questionId}` },
    update: {
      finalAttemptId: attempt.id,
      totalScore: attempt.score,
    },
    ...
  });
  ```
  *Finding*: Every code execution unconditionally updates `finalAttemptId` and `totalScore` to the newest attempt. If a student achieves 10/10 on Attempt 1 and introduces a bug resulting in 0/10 on Attempt 2, the submission score is overwritten with 0.
- **Rubric Flow & Faculty Overrides**:  
  - Rubrics are defined in `Rubric` model with JSON criteria (e.g. Program Logic: 50%, Accuracy: 30%, Viva: 20%).
  - Faculty can override automated scores by submitting rubric marks at `POST /api/faculty/marks/publish` (`src/app/api/faculty/marks/publish/route.ts`, lines 18-26), storing `rubricScoresJson` and updating `totalScore`.
- **Marks Publishing & Student Visibility**:  
  - Submissions are initially marked as `SUBMITTED`.
  - Students cannot see finalized marks or leaderboard standings until faculty invokes the publish route (`submission.status = 'PUBLISHED'`). In `src/app/api/analytics/route.ts` (line 37), leaderboard and student total marks query only `submissions: { where: { status: 'PUBLISHED' } }`.
- **Stored Attempt Fields**:  
  In PostgreSQL `Attempt` table: `id`, `sessionId`, `studentId`, `questionId`, `attemptNumber`, `code`, `language`, `status`, `executionTime`, `memoryUsed`, `score`, `testResultsJson`, `aiSuggestions`. (Standard output and error streams are stored inside the `testResultsJson` array).
- **Evidence**: `src/app/api/student/attempts/route.ts` (lines 101, 106-123), `src/app/api/faculty/marks/publish/route.ts` (lines 18-26), `src/app/api/analytics/route.ts` (lines 36-39).
- **Status**: **FOUND**

---

## SECTION G. AI FEEDBACK

### G1. AI Architecture and Data Ingestion
- **Implementation Location**:  
  Implemented in [`src/app/api/ai/assistant/route.ts`](file:///c:/Users/Admin/Desktop/LabOS/src/app/api/ai/assistant/route.ts) (API) and rendered via the "Academic AI Assistant" drawer in [`src/app/student/dashboard/page.tsx`](file:///c:/Users/Admin/Desktop/LabOS/src/app/student/dashboard/page.tsx) (lines 911-918, 1200-1280).
- **Assistant Type (Chat vs. Automatic Feedback)**:  
  **BOTH**:
  1. *Interactive Chat Assistant*: Students can ask open-ended questions about their code or algorithms via the AI drawer.
  2. *Automatic Feedback*: When student code fails test cases or compilation, deterministic pedagogical advice is attached to `executionResult.aiSuggestions` in `src/lib/executionEngine.ts` (lines 60-69).
- **Data Ingested by Gemini API**:  
  In `src/app/api/ai/assistant/route.ts` (lines 11, 23-30), the API receives:
  1. `prompt`: Student's text question.
  2. `contextCode`: Current code string from the Monaco editor.
  3. `subjectName`: Name of the academic subject.
- **Hidden Test Case Isolation**:  
  **CONFIRMED: Hidden test cases are NEVER sent to the AI API**. The route handler only accepts `prompt`, `contextCode`, and `subjectName`; test cases are neither queried from the database nor included in the prompt.
- **Evidence**: `src/app/api/ai/assistant/route.ts` (lines 11-41), `src/lib/executionEngine.ts` (lines 60-69).
- **Status**: **FOUND**

---

### G2. System Instruction, Model Parameters, and Guardrails
- **Full System Instruction Text**:
  ```text
  You are DOCS AI, an expert academic coding & computer science assistant for university students.
  Subject context: ${subjectName || 'Computer Science Laboratory'}
  Current student code (if any):
  ```
  ${contextCode || 'No code provided'}
  ```

  Provide a concise, highly educational response, explaining relevant data structures, algorithm complexity, logic fixes, or conceptual explanations cleanly in Markdown. Do NOT give complete assignment solution writeups directly if it bypasses practical learning; guide them step-by-step to find the answer.
  ```
- **Model Name & Parameters**:  
  - Model: **`gemini-2.5-flash`** (line 33)  
  - Temperature: **`0.7`** (line 37)
- **Fallback Behaviour (Offline / Missing API Key)**:  
  If `GEMINI_API_KEY` is empty, unset, or the API call fails, the endpoint returns a deterministic static fallback:
  ```markdown
  ### ✨ DOCS AI Assistant (Offline Mode)
  **Question**: "[prompt]"
  **Academic Guidance**:
  - **Algorithms**: Consider if sorting or using a HashMap might optimize your approach.
  - **Edge Cases**: Make sure to test for empty inputs, negative numbers, or array bounds limits.
  - **Syntax**: Verify semicolons, indentation, and correct library imports.
  ```
- **Rate Limits & Storage**:  
  - **Rate Limits**: None explicitly set on `/api/ai/assistant` (no IP or token limiter).
  - **Database Storage**: AI chat responses are ephemeral and **NOT stored in the database**.
  - **Impact on Marks**: **CONFIRMED: ZERO IMPACT**. Marks are strictly derived from automated test case verdicts and faculty rubric overrides.
- **Evidence**: `src/app/api/ai/assistant/route.ts` (lines 23-59).
- **Status**: **FOUND**

---

### G3. Privacy Audit of Data Sent to External AI
- **Student Data Sent to External Provider**:  
  Only the student's typed prompt text, their current code buffer, and the subject name are transmitted. No personal identifiers (no student name, email, roll number, user ID, or IP address) are included in the Google Gemini API request payload.
- **Evidence**: `src/app/api/ai/assistant/route.ts` (lines 23-39).
- **Status**: **FOUND**

---

## SECTION H. PLAGIARISM AND AI-CODE DETECTION

### H1. Similarity Algorithm Architecture
- **Implementation File**: [`src/app/api/faculty/plagiarism/route.ts`](file:///c:/Users/Admin/Desktop/LabOS/src/app/api/faculty/plagiarism/route.ts) (lines 15-43, 114-155).
- **Step-by-Step Pipeline**:
  1. **Normalization & Sanitization (`tokenizeCode`)**:
     - Strips block comments: `/\/\*[\s\S]*?\*\//g`
     - Strips line comments: `/\/\/.*/g` and `/#.*/g`
     - Replaces programming keywords (`int`, `float`, `double`, `char`, `var`, `let`, `const`, `def`, `function`, `return`, `if`, `else`, `for`, `while`, `import`, `include`) with `'TOK_KEY'`.
     - Replaces all user-defined identifiers `/[a-zA-Z_][a-zA-Z0-9_]*/g` with `'VAR'`.
     - Strips all whitespace: `/\s+/g` -> `''`.
  2. **Tokenization Library**:  
     **REGEX-BASED NORMALIZATION, NOT A TRUE AST PARSER**.  
     The implementation uses regular expressions to normalize keywords and identifiers rather than an abstract syntax tree parser library (e.g. Babel, Tree-sitter, or Clang).
  3. **N-gram / K-gram Generation**:  
     Generates sliding substrings with **$k = 4$** characters (`sanitized.substring(i, i + 4)`).
  4. **Similarity Formula**:  
     **Jaccard Similarity Coefficient**:
     $$\text{Similarity}(\%) = \text{round}\left(\frac{|Set_1 \cap Set_2|}{|Set_1 \cup Set_2|} \times 100\right)$$
  5. **Pair Selection**:  
     Iterates pairwise across all students within the **same practical session (`sessionId`)** who submitted code for the **same question (`sub1.questionId === sub2.questionId`)**.
  6. **UI Presentation & Export**:  
     Renders a sorted list of pairs with student names, roll numbers, question titles, similarity percentage badges, and an interactive side-by-side Monaco diff modal.  
     **Exporting**: **NOT IMPLEMENTED**. There is no CSV or PDF export button for the plagiarism report.
- **Evidence**: `src/app/api/faculty/plagiarism/route.ts` (lines 15-43, 115-155), `src/app/faculty/dashboard/page.tsx` (lines 1050-1280).
- **Status**: **FOUND** (Regex tokenization verified; AST label in UI is marketing terminology for tokenized lexical structure).

---

### H2. AI-Likelihood Detector
- **Implementation File**: [`src/lib/aiDetector.ts`](file:///c:/Users/Admin/Desktop/LabOS/src/lib/aiDetector.ts) (lines 10-113).
- **Indicators and Exact Point Weights**:
  1. **AI Explanatory Comments (+18 points each)**:
     - Big-O / complexity annotations (`time complexity`, `space complexity`, `O(N)`)
     - Textbook code segmentation (`base case`, `recursive case`, `driver code`, `helper function`)
     - Step-by-step commentary (`step 1`, `initialize`, `iterate`, `loop through`, `check if`)
     - Formal docstring syntax (`@param`, `@returns`, `@brief`, `@author`)
     - Conversational LLM response residue (`here is the complete solution`, `note:`)
  2. **Comment Line Density**:
     - $> 35\%$ comment lines: **+20 points**
     - $> 20\%$ comment lines: **+10 points**
  3. **Canonical LLM Variable Naming** (`current`, `temp`, `result`, `buffer`, `output`, `isValid`, `visited`, `matrix`, `dummyNode`, `prevNode`, `nextNode`):
     - $\ge 4$ matches: **+16 points**
     - $\ge 2$ matches: **+8 points**
  4. **Defensive Guard Clauses** (`if (ptr == NULL)`, `if (!node) return`, `std::ios_base::sync_with_stdio(false)`):
     - $\ge 2$ checks: **+12 points**
  5. **Formatting Uniformity**:
     - 4-space indentation ratio $> 40\%$ over $> 10$ lines: **+8 points**
- **Score Clamping**: Score clamped between **8%** and **96%**.
- **Risk Thresholds**:
  - **HIGH**: $\ge 60\%$
  - **MODERATE**: $35\% - 59\%$
  - **LOW**: $< 35\%$
- **Evidence**: `src/lib/aiDetector.ts` (lines 20-113).
- **Status**: **FOUND**

---

### H3. Known Algorithmic Limitations & False-Positive Risks
1. **Short Problem False Positives in Plagiarism**:  
   Because all identifiers are collapsed to `VAR` and keywords to `TOK_KEY`, any two concise, correct programs solving elementary problems (e.g., while-loop summing 1 to N, or checking even numbers) collapse to identical token streams, producing artificial similarity scores above 75%.
2. **Pedagogical Good-Practice False Positives in AI Detector**:  
   Students taught to write good comments, add docstrings (`@param`), check for null pointers, or use standard variable names (`temp`, `result`, `visited`) accumulate points (+18 for docstrings, +16 for names, +12 for null checks), causing human code to be flagged as MODERATE or HIGH risk.
- **Status**: **FOUND**

---

## SECTION I. ATTENDANCE AND ANTI-CHEAT

### I1. Telemetry, Lockout Mechanics, and the 75% Attendance Rule
- **Heartbeat Interval**:  
  Client sends a heartbeat to `POST /api/student/sessions/heartbeat` (`src/app/student/dashboard/page.tsx`, lines 165-167):
  - Normal operation: **Every 15,000 ms (15 seconds)**.
  - Locked state (waiting for faculty unlock): **Every 3,000 ms (3 seconds)**.
- **Tab-Switch Rules & Lockout Threshold**:  
  Monitored via browser window blur and `visibilitychange` events in `src/app/student/dashboard/page.tsx` (lines 620-645), reporting to `POST /api/student/sessions/violation`:
  - Limit: **3 Tab Switches / Blur Events** (`src/app/api/student/sessions/violation/route.ts`, line 69).
  - Strike 1 & 2: Warning modal with remaining strikes counter.
  - Strike 3: Sets `isLocked: true`, triggers an exam lockout modal, logs `AuditLog` action `EXAM_LOCKED`, and generates a high-priority notification for the faculty.
- **Unlock Authorization Flow**:  
  Only the faculty member assigned to the session can unlock the student via `POST /api/faculty/sessions/unlock` (`src/app/api/faculty/sessions/unlock/route.ts`). Upon unlock, `isLocked` is reset to `false`, `unlockedByFaculty` is set to `true`, and the student's 3-second heartbeat detects the unlock, releasing the editor.
- **The 75% Attendance Rule**:  
  Calculated in `src/app/api/attendance/route.ts`:
  $$\text{Attendance Percentage} = \text{round}\left(\frac{\text{Attended Labs}}{\text{Total Conducted Labs}} \times 100\right)$$
  - Faculty View: Any student with $\text{percentage} < 75\%$ is marked with `isDefaulter: true` and highlighted in red on the session roster (`src/app/api/attendance/route.ts`, line 277).
  - Student View: Students see their attendance percentage and an exam eligibility badge (`Eligible` in green if $\ge 75\%$, `Not Eligible` in red if $< 75\%$, line 442).
- **Who Sees What**:  
  - **Admin**: Institute-wide summary, department-wise averages, subject-wise attendance distributions, and total defaulters across all branches.
  - **Faculty**: Class roster for assigned batches, live attendance count, individual student percentages, tab-switch counts, and live unlock controls.
  - **Student**: Personal attendance cards per enrolled course, total labs attended, attendance percentage, and exam eligibility status.
- **Evidence**: `src/app/api/student/sessions/heartbeat/route.ts` (lines 1-85), `src/app/api/student/sessions/violation/route.ts` (lines 44-105), `src/app/api/faculty/sessions/unlock/route.ts`, `src/app/api/attendance/route.ts` (lines 270-285, 440-448), `src/app/student/dashboard/page.tsx` (lines 160-175).
- **Status**: **FOUND**

---

## SECTION J. ANALYTICS

### J1. Metrics, Charts, and Computation Logic
- **Admin System Analytics (`/api/analytics`, `src/app/admin/dashboard/page.tsx`)**:
  - `totalStudents`: `prisma.user.count({ where: { role: 'STUDENT' } })`
  - `totalFaculty`: `prisma.user.count({ where: { role: 'FACULTY' } })`
  - `totalSubjects`: `prisma.subject.count()`
  - `totalSessions`: `prisma.practicalSession.count()`
  - `totalSubmissions`: `prisma.submission.count()`
  - `totalAttempts`: `prisma.attempt.count()`
  - `totalAttendances`: Sum of all `sessionEntries.length` across all sessions.
  - `activeSessions`: `allSessions.filter(s => s.status === 'ACTIVE').length`
  - Interactive Sessions Telemetry Table: Detailed rows per lab session displaying subject code, experiment title, faculty email, batch name, total attendees, students who wrote code, total submissions, attempts count, and student-level audit drawer (tab switches, lock state, scores).
- **Faculty Analytics (`/api/analytics`, `src/app/faculty/dashboard/page.tsx`)**:
  - `totalStudents`: Enrolled students across allocated batches.
  - `totalSessions`: Sessions conducted by this faculty member (`where: { facultyId: user.id }`).
  - `totalSubmissions`: Submissions for faculty sessions.
  - `nonSubmitters`: Array of students enrolled in the batch with zero submissions.
  - Attendance Defaulter Roster: Tabular list of students with attendance percentages below 75%.
- **Student Analytics (`/api/analytics`, `src/app/student/dashboard/page.tsx`)**:
  - `totalAttempts`: Total code execution attempts by student.
  - `passedAttempts`: Total attempts where `status === 'PASSED'`.
  - `passRate`: `Math.round((passedAttempts / totalAttempts) * 100)`.
  - `difficultyProgression`: Counts of passed questions categorized by difficulty (`EASY`, `MEDIUM`, `HARD`).
  - `publishedMarksCount`: Count of submissions where `status === 'PUBLISHED'`.
  - Global Leaderboard: Ranked student standings based on published marks and pass rates.
- **Evidence**: `src/app/api/analytics/route.ts` (lines 14-250), `src/app/admin/dashboard/page.tsx` (lines 1876-2100).
- **Status**: **FOUND**

---

### J2. Explanation of Analytics Discrepancy (0 Code Runs vs. Historical Records)
- **Question**: Why did the Admin System Analytics screen show 0 code runs and 0 sessions in recent tests, while earlier notes recorded 13 submissions and 16 attempts?
- **Root Cause & Code Verification**:  
  1. The Admin System Analytics endpoint (`src/app/api/analytics/route.ts`, lines 135-137) queries live row counts directly from the active database:
     ```typescript
     const totalSessions = await prisma.practicalSession.count();
     const totalSubmissions = await prisma.submission.count();
     const totalAttempts = await prisma.attempt.count();
     ```
  2. In [`prisma/seed.ts`](file:///c:/Users/Admin/Desktop/LabOS/prisma/seed.ts) (lines 10-22), the reset script deliberately purges all historical operational data:
     ```typescript
     await prisma.submission.deleteMany();
     await prisma.attempt.deleteMany();
     await prisma.sessionEntry.deleteMany();
     await prisma.practicalSession.deleteMany();
     ```
  3. When the PostgreSQL database was reseeded, all historical session and execution records were wiped clean. The freshly seeded PostgreSQL database contained 1 Admin, 1 Faculty, 1 Student, and 0 practical sessions.
  4. In contrast, the historical SQLite database ([`prisma/dev.db`](file:///c:/Users/Admin/Desktop/LabOS/prisma/dev.db)) and JSON snapshot ([`prisma/data-backup.json`](file:///c:/Users/Admin/Desktop/LabOS/prisma/data-backup.json)) preserved the earlier development test run data (55 attempts, 5 submissions, 3 practical sessions).
  5. *Conclusion*: The query itself is correct and unconstrained by date filters; the 0 count was an exact reflection of querying a freshly initialized PostgreSQL database instance prior to conducting new live lab sessions.
- **Evidence**: `src/app/api/analytics/route.ts` (lines 135-137), `prisma/seed.ts` (lines 9-22), `research_eval/check_sqlite.py`.
- **Status**: **FOUND**
"""

with open('research_eval/research_answers.md', 'a', encoding='utf-8') as f:
    f.write(sections_b_to_j)

print("Successfully appended Sections B to J to research_eval/research_answers.md!")
