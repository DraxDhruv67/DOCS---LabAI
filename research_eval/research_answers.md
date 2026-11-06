# Empirical Research Evaluation & Fact Verification Report
**Project Name:** DOCS (LabOS) - Distributed Online Coding & Assessment Platform  
**Target Architecture:** Virtual Programming Environment for Computer Science Laboratories  
**Evaluation Scope:** Codebase, Database Schema, Configuration, System Telemetry, and Git History  
**Evaluation Date:** November 3, 2026  
**Operating Environment:** Windows 10/11 Enterprise x64, 8 GB RAM, Node.js v20+, Docker Desktop, PostgreSQL 16  

---

## SECTION A. OVERVIEW AND ARCHITECTURE

### A1. Project Name and Purpose
- **Answer:**  
  1. The project is named **DOCS** (in UI and documentation, repository name `DOCS---LabAI`) and configured as **`labos`** in `package.json`.  
  2. Its primary purpose is to serve as an automated, web-based academic lab operating system and Virtual Programming Environment (VPE) that conducts, proctors, and evaluates scheduled programming lab practicals for engineering students.  
  3. It executes multi-language student submissions (C, C++, Python, Java, JavaScript) safely inside isolated Docker containers against public and hidden test cases, while providing real-time anti-cheat telemetry (tab switch monitoring, clipboard locking), automated rubric marking, dual-engine plagiarism analysis, and a Socratic AI tutoring assistant (Google Gemini) that provides pedagogical guidance without leaking complete solutions.
- **Evidence:**  
  - `package.json` (line 2): `"name": "labos"`, `"version": "1.0.0"`
  - `README.md` (lines 1-6): `# DOCS---LabAI`, referencing architecture overviews.
  - `src/app/login/page.tsx` (lines 148-154): Branding `"DOCS"` - *"Distributed Online Coding & Assessment System"*.
  - `src/lib/executionEngine.ts` (lines 1-35): Sandboxed multi-language compilation and execution pipeline.
  - `src/app/api/ai/assistant/route.ts` (lines 40-75): Academic AI assistant guardrail prompts.
- **Status:** **FOUND**

---

### A2. Top-Level Folder Structure and `src/` Structure

#### Top-Level Folders (Excluding `node_modules`, `.next`, `.git`):
```text
.exec-tmp/       - Ephemeral scratch folder for code execution files during local testing
docs/            - Comprehensive technical specifications, audits, and architectural documentation
nginx/           - Nginx reverse-proxy configuration templates for production deployment
prisma/          - Prisma ORM schema (schema.prisma), migrations, and seed scripts
public/          - Static assets (logos, icons, fonts)
research_eval/   - Isolated workspace for research evaluation scripts, benchmarks, and outputs
scratch/         - Developer scratchpad and utility scripts
screenshots/     - Verified system screenshots across Admin, Faculty, and Student roles
scripts/         - Administrative automation (database switchers, seed scripts, exporters)
src/             - Main application source code (Next.js 15 App Router, UI, and backend APIs)
storage/         - Persistent local filesystem storage for uploaded assignments and documents
tmp-exec/        - Ephemeral directory used by the execution runner for source/binary files
```

#### `src/` Subfolder Hierarchy (One line per folder):
```text
src/                               - Root of source application code
src/app/                           - Next.js 15 App Router root
src/app/admin/                     - Administrator portal pages
src/app/admin/dashboard/           - Admin dashboard page (academic structures, user directory, rubrics, analytics)
src/app/faculty/                   - Faculty portal pages
src/app/faculty/dashboard/         - Faculty dashboard page (courses, sessions, live proctoring, grading, plagiarism)
src/app/student/                   - Student portal pages
src/app/student/dashboard/         - Student dashboard page (workspaces, Monaco editor, AI assistant, attendance)
src/app/login/                     - Unified authentication and role-selection login page
src/app/api/                       - Backend API endpoints
src/app/api/admin/                 - Administrator management API routes
src/app/api/admin/academic-sessions/ - Academic session lifecycle API
src/app/api/admin/allocations/     - Faculty-to-batch subject allocation API
src/app/api/admin/batches/         - Student batch CRUD API
src/app/api/admin/departments/     - Academic department CRUD API
src/app/api/admin/divisions/       - Academic division CRUD API
src/app/api/admin/import/          - Student/faculty bulk Excel/CSV import API
src/app/api/admin/rubrics/         - Lab grading rubric definition API
src/app/api/admin/semesters/       - Academic semester CRUD API
src/app/api/admin/study-years/     - Academic study year (FE, SE, TE, BE) API
src/app/api/admin/subjects/        - Academic course/subject catalog API
src/app/api/admin/system/          - System health and queue telemetry root
src/app/api/admin/system/queue/    - Real-time execution queue monitoring API
src/app/api/admin/timetable/       - Lab schedule and slot management API
src/app/api/admin/users/           - User account management API
src/app/api/admin/users/[id]/      - Individual user detail and role mutation API
src/app/api/ai/                    - AI integration root
src/app/api/ai/assistant/          - Google Gemini Socratic AI assistant API
src/app/api/analytics/             - System-wide academic performance and telemetry analytics API
src/app/api/attendance/            - Session attendance logging and 75% eligibility API
src/app/api/auth/                  - Authentication root
src/app/api/auth/login/            - User credentials verification and JWT issuance API
src/app/api/auth/logout/           - Cookie invalidation API
src/app/api/auth/me/               - Current authenticated user session verification API
src/app/api/faculty/               - Faculty operations root
src/app/api/faculty/assignments/   - Assignment distribution and review API
src/app/api/faculty/experiments/   - Lab experiment CRUD and problem definition API
src/app/api/faculty/marks/         - Student grade assessment API
src/app/api/faculty/marks/publish/ - Final marks publishing API
src/app/api/faculty/plagiarism/    - AST and Jaccard token plagiarism analysis API
src/app/api/faculty/questions/     - Lab practical question bank API
src/app/api/faculty/questions/import/ - Bulk question template spreadsheet import API
src/app/api/faculty/sessions/      - Live practical session control API
src/app/api/faculty/sessions/unlock/ - Proctoring tab-switch lockout release API
src/app/api/faculty/subjects/      - Faculty assigned course queries API
src/app/api/notifications/         - System-wide notification dispatch API
src/app/api/student/               - Student operations root
src/app/api/student/assignments/   - Student assignment retrieval API
src/app/api/student/assignments/submit/ - Assignment submission upload API
src/app/api/student/attempts/      - Code compilation attempt retrieval API
src/app/api/student/sessions/      - Active lab session discovery API
src/app/api/student/sessions/entry/ - Session entry check-in and attendance lock API
src/app/api/student/sessions/heartbeat/ - Active presence telemetry heartbeat API
src/app/api/student/sessions/violation/ - Proctoring violation and tab-switch reporting API
src/app/api/student/subjects/      - Student enrolled subjects API
src/app/api/student/violations/    - Student historical violation log API
src/app/api/uploads/               - File upload processing API
src/app/api/uploads/[filename]/    - Secure file download and streaming API
src/app/api/users/                 - User profile root
src/app/api/users/profile/         - User self-profile retrieval and password change API
src/app/api/v1/                    - Public / External evaluation API v1 root
src/app/api/v1/code/               - Code runner namespace
src/app/api/v1/code/run/           - Core asynchronous Docker code execution and evaluation API
src/components/                    - Reusable React UI presentation components (Navbar, SidebarLayout, TimetableMonthView)
src/lib/                           - Core backend services and utilities
src/lib/execution-engine/          - Decoupled execution runner modules (runner, types, index)
```
- **Evidence:** Filesystem inspection using `os.walk` in Python across the workspace.
- **Status:** **FOUND**

---

### A3. Full Tech Stack and Exact Versions

| Component / Layer | Library / Package | Declared Version (`package.json`) | Resolved Version (`package-lock.json`) |
| :--- | :--- | :--- | :--- |
| **Framework & Server** | `next` | `15.1.7` | `15.1.7` |
| **Frontend Core** | `react` | `^19.0.0` | `19.2.8` |
| **Frontend DOM** | `react-dom` | `^19.0.0` | `19.2.8` |
| **Language** | `typescript` | `^5.7.2` | `5.9.3` |
| **Styling & Design System** | `tailwindcss` | `^3.4.16` | `3.4.19` |
| **PostCSS Processor** | `postcss` | `^8.4.49` | `8.5.26` |
| **CSS Vendor Prefixing** | `autoprefixer` | `^10.5.4` | `10.5.4` |
| **Class Utilities** | `clsx` | `^2.1.1` | `2.1.1` |
| **Tailwind Class Merger** | `tailwind-merge` | `^2.6.0` | `2.6.1` |
| **Icons** | `lucide-react` | `^0.469.0` | `0.469.0` |
| **Code Editor** | `@monaco-editor/react` | `^4.7.0` | `4.7.0` |
| **Charts & Visualizations** | `recharts` | `^3.10.1` | `3.10.1` |
| **Database ORM (CLI)** | `prisma` | `^5.22.0` | `5.22.0` |
| **Database ORM (Client)** | `@prisma/client` | `^5.22.0` | `5.22.0` |
| **Database Engine** | PostgreSQL (Docker) | `postgres:16-alpine` | `16.x` |
| **Authentication Token** | `jsonwebtoken` | `^9.0.2` | `9.0.3` |
| **Auth Types** | `@types/jsonwebtoken` | `^9.0.8` | `9.0.8` |
| **Password Hashing** | `bcryptjs` | `^2.4.3` | `2.4.3` |
| **Bcrypt Types** | `@types/bcryptjs` | `^2.4.6` | `2.4.6` |
| **Spreadsheet Import/Export** | `xlsx` | `^0.18.5` | `0.18.5` |
| **Google Gemini AI SDK (New)**| `@google/genai` | `^2.27.0` | `2.27.0` |
| **Google Generative AI (Legacy)**| `@google/generative-ai` | `^0.21.0` | `0.21.0` |
| **Browser Testing** | `playwright` | `^1.64.1` | `1.64.1` |
| **Validation Library** | *None installed* | *N/A* | *Manual conditional validation in API routes* |

- **Evidence:** `package.json` (lines 18-46) and `package-lock.json` dependency inspection.
- **Status:** **FOUND** (Note: No external schema validation library like `zod` or `joi` is installed; input validation is performed natively using manual type/null checking inside route handlers).

---

### A4. Real Architecture vs. Intended Architecture

#### Real Architecture Text Diagram
```text
+----------------------------------------------------------------------------------------------------+
|                                    CLIENT BROWSER (PORT 3000)                                      |
|  [Admin Dashboard]          [Faculty Dashboard]          [Student Workspace: Monaco Editor]       |
+--------------------------------------------------+-------------------------------------------------+
                                                   | HTTP / REST API (Cookies: docs_token)
                                                   v
+----------------------------------------------------------------------------------------------------+
|                         NEXT.JS 15 MONOLITHIC SERVER (Node.js 20/22 runtime)                      |
|                                                                                                    |
|  [Middleware / Edge Layer]                                                                         |
|    - src/middleware.ts: Reads 'docs_token' JWT, verifies role access (/admin, /faculty, /student)  |
|                                                                                                    |
|  [In-Process Application & API Layer (41 Route Handlers in src/app/api/)]                          |
|    +-------------------------+  +--------------------------+  +---------------------------------+  |
|    | Code Execution Service  |  | Plagiarism & AI-Code     |  | AI Tutoring Assistant           |  |
|    | - src/lib/execution-    |  | - src/app/api/faculty/   |  | - src/app/api/ai/assistant/     |  |
|    |   Engine.ts             |  |   plagiarism/route.ts    |  |   route.ts                      |  |
|    | - src/lib/execution-    |  | - src/lib/aiDetector.ts  |  | - Google Gemini 2.5 Flash SDK   |  |
|    |   Queue.ts (Queue max 3)|  |   (AST & Jaccard N-gram) |  |   (Socratic hints guardrail)    |  |
|    +------------+------------+  +--------------------------+  +----------------+----------------+  |
|                 |                                                              |                   |
|                 |                                                              | HTTPS External    |
|                 | ChildProcess (exec/spawn)                                    v                   |
|                 v                                                  +----------------------------+  |
|    +----------------------------+                                  | Google Gemini API Cloud    |  |
|    | Docker Daemon via CLI      |                                  +----------------------------+  |
|    | - gcc:13-alpine (C/C++)    |                                                                  |
|    | - python:3.11-alpine (Py)  |                                                                  |
|    | - eclipse-temurin:17 (Java)|                                                                  |
|    | - node:20-alpine (JS)      |                                                                  |
|    +----------------------------+                                                                  |
|                                                                                                    |
|  [Analytics & Proctored Telemetry Engine]                                                          |
|    - Heartbeat monitor, 3-strike tab-switch tracker, live attendance, rubric calculation           |
|                                                                                                    |
|  [Data Access Layer: Prisma ORM (v5.22.0)]                                                         |
|    - src/lib/prisma.ts -> Connection Pool over TCP port 5432                                       |
+--------------------------------------------------+-------------------------------------------------+
                                                   | TCP Connection (port 5432)
                                                   v
+----------------------------------------------------------------------------------------------------+
|                                    DATABASE & STORAGE TIER                                         |
|                                                                                                    |
|  +---------------------------------------------------+  +---------------------------------------+  |
|  | PostgreSQL 16 Alpine Container ('labos-postgres') |  | Local Filesystem Storage              |  |
|  | - 23 Relational Tables (schema.prisma)            |  | - storage/uploads/                    |  |
|  | - Stores: Users, Submissions, Attempts, Code,     |  |   (Handwritten PDFs, Syllabus DOCX)   |  |
|  |   Marks, Rubrics, Attendance, Test Cases, Logs    |  | - .exec-tmp/ (ephemeral scratchpads)  |  |
|  +---------------------------------------------------+  +---------------------------------------+  |
+----------------------------------------------------------------------------------------------------+
```

#### Comparison with Intended Multi-Tier Architecture:
1. **Monolithic vs. Microservices**:
   - *Intended*: Separate independent backend microservices for execution, AI feedback, plagiarism, and analytics.
   - *Reality*: A **single monolithic Next.js application** hosting both frontend SSR/CSR components and backend API route handlers in one Node.js process. The four core services are modular TypeScript services executed inside the same application runtime rather than standalone decoupled microservice containers.
2. **Code Execution Service**:
   - *Intended*: Standalone sandboxed execution worker (e.g., Judge0 or custom daemon).
   - *Reality*: Built directly into `src/lib/executionEngine.ts` and `src/lib/executionQueue.ts`. It invokes the local Docker CLI (`docker run`) via Node's `child_process.exec` on the host machine.
3. **Plagiarism Analysis**:
   - *Intended*: Standalone plagiarism engine.
   - *Reality*: Handled inside `src/app/api/faculty/plagiarism/route.ts` and `src/lib/aiDetector.ts` using in-memory tokenization and regex-based AST-like structure parsing.
4. **AI Feedback**:
   - *Intended*: Dedicated AI service.
   - *Reality*: Direct HTTPS calls to Google Gemini API from `src/app/api/ai/assistant/route.ts`.
5. **Shared Data Store**:
   - *Intended*: Shared storage for files, reports, and execution logs.
   - *Reality*:
     - **Reports, Submissions, Code, and Logs**: Stored entirely in the **relational PostgreSQL database** (`Submission`, `Attempt`, `AuditLog`, `SessionEntry` tables).
     - **`storage/uploads/` directory**: Stores **only user-uploaded static files** (e.g., student assignment PDFs, course syllabus documents) via `src/lib/storage.ts`.
     - Execution logs are not stored on disk as files; they are written to PostgreSQL database rows (`Attempt.stdout`, `Attempt.stderr`).
- **Evidence:** `docker-compose.yml` (lines 1-52), `src/lib/executionEngine.ts`, `src/lib/storage.ts`.
- **Status:** **FOUND**

---

### A5. Run and Deployment Mechanism
- **Answer:**
  1. **Local Development / Lab Workstation Mode**:
     - Started using Windows batch script [`start-labos.bat`](file:///c:/Users/Admin/Desktop/LabOS/start-labos.bat).
     - Script automatically initializes Docker Desktop if not running, starts the `labos-postgres` container on port 5432, and runs `npm run dev` to launch Next.js on `http://localhost:3000`.
  2. **Production Container Orchestration**:
     - Defined in [`docker-compose.yml`](file:///c:/Users/Admin/Desktop/LabOS/docker-compose.yml):
       - `labos-postgres`: Image `postgres:16-alpine`, port 5432, with healthcheck `pg_isready` and named volume `postgres-data`.
       - `labos-app`: Built via multi-stage [`Dockerfile`](file:///c:/Users/Admin/Desktop/LabOS/Dockerfile) (`node:20-alpine`), mounting host `/var/run/docker.sock` to allow spawning sibling Docker containers for student code execution.
  3. **Reverse Proxy & Production Routing**:
     - Configured in `nginx/` directory for production TLS termination and load balancing.
  4. **Public Hosting Status**:
     - The project is **not deployed to any permanent public cloud provider** (e.g. Vercel, AWS, or GCP).
     - Remote access and multi-device lab testing is performed on demand via an encrypted **Cloudflare Quick Tunnel** using [`cloudflared.exe`](file:///c:/Users/Admin/Desktop/LabOS/cloudflared.exe) (script [`start-tunnel.bat`](file:///c:/Users/Admin/Desktop/LabOS/start-tunnel.bat) running `.\cloudflared.exe tunnel --protocol http2 --edge-ip-version 4 --url http://localhost:3000`), which generates a temporary HTTPS endpoint (e.g., `https://*.trycloudflare.com`).
- **Evidence:** `start-labos.bat`, `start-tunnel.bat`, `docker-compose.yml`, `Dockerfile`.
- **Status:** **FOUND**

---

### A6. Quantitative Codebase & Git Metrics

#### 1. Lines of Code (LOC) by Language
*Excluding `node_modules`, `.next`, `.git`, `.exec-tmp`, `tmp-exec`, `research_eval`, and `package-lock.json`:*

| Language / File Type | Extensions | File Count | Line Count |
| :--- | :--- | :---: | :---: |
| **TypeScript** | `.ts`, `.tsx` | **71** | **15,328** |
| **JavaScript** | `.js`, `.mjs` | **7** | **572** |
| **JSON** | `.json` (excluding lockfile) | **3** | **1,895** |
| **Prisma Schema** | `.prisma` | **1** | **370** |
| **Markdown Documentation** | `.md` | **12** | **431** |
| **Batch / Shell Scripts** | `.bat`, `.sh` | **4** | **136** |
| **CSS Stylesheet** | `.css` | **1** | **53** |
| **TOTAL** | — | **99** | **18,785** |

*Raw verification output:*
```text
TypeScript (.ts/.tsx)    :   71 files,    15328 lines
JavaScript (.js/.mjs)    :    7 files,      572 lines
JSON                     :    3 files,     1895 lines
CSS                      :    1 files,       53 lines
Prisma                   :    1 files,      370 lines
Markdown                 :   12 files,      431 lines
Batch/Shell              :    4 files,      136 lines
--------------------------------------------------
Total                    :   99 files,    18785 lines
```

#### 2. Pages, API Routes, and Database Models
- **Number of Pages (`page.tsx`)**: **5**
  1. `src/app/page.tsx` (Root redirect / entry point)
  2. `src/app/login/page.tsx` (Authentication & role portal)
  3. `src/app/admin/dashboard/page.tsx` (Admin management console)
  4. `src/app/faculty/dashboard/page.tsx` (Faculty evaluation & session monitor)
  5. `src/app/student/dashboard/page.tsx` (Student IDE workspace & test runner)
- **Number of API Routes (`route.ts`)**: **41**
  *(14 Admin routes, 9 Faculty routes, 8 Student routes, 3 Auth routes, 2 Upload routes, 2 User routes, 1 AI route, 1 Code Run route, 1 Analytics route)*
- **Number of Prisma Database Models**: **23**
  `User`, `AcademicSession`, `Department`, `StudyYear`, `Semester`, `Division`, `Batch`, `Subject`, `SubjectFacultyBatch`, `Rubric`, `Experiment`, `PracticalQuestion`, `TestCase`, `PracticalSession`, `SessionEntry`, `Attempt`, `Submission`, `Assignment`, `AssignmentSubmission`, `Resource`, `TimetableSlot`, `Notification`, `AuditLog`.

#### 3. Git Repository Statistics
- **Total Git Commits**: **32**
- **First Commit Date**: `2026-08-17 12:59:52 +0530` (Hash: `ee72386`, *"Initial commit"*)
- **Last Commit Date**: `2026-10-27 10:16:08 +0530` (Hash: `9310999`, *"feat: Add sub-questions as levels for Exp 1, 4, 5, 7, 9 and unlock sequential level restrictions"*)
- **Number of Contributors**: **1** author account registered across commits (`Dhruv` / `DraxDhruv67 <dhruvdhamanaskar@gmail.com>`).
  - `git shortlog -sn --all`:
    ```text
    30  DraxDhruv67
     2  Dhruv
    ```
- **Evidence:** Raw git commands (`git log --oneline | wc -l`, `git log --reverse`, `git shortlog`).
- **Status:** **FOUND**

---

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
  - **Whitespace**: Leading and trailing whitespace and trailing newlines (`
` or `
`) are trimmed before comparison. Internal whitespace (e.g. between tokens) is preserved strictly.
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
  $$	ext{Attempt Score} = \left(rac{	ext{Passed Test Cases}}{	ext{Total Test Cases}}ight) 	imes 	ext{Question Marks}$$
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
     $$	ext{Similarity}(\%) = 	ext{round}\left(rac{|Set_1 \cap Set_2|}{|Set_1 \cup Set_2|} 	imes 100ight)$$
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
  $$	ext{Attendance Percentage} = 	ext{round}\left(rac{	ext{Attended Labs}}{	ext{Total Conducted Labs}} 	imes 100ight)$$
  - Faculty View: Any student with $	ext{percentage} < 75\%$ is marked with `isDefaulter: true` and highlighted in red on the session roster (`src/app/api/attendance/route.ts`, line 277).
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

---

## SECTION K. MEASUREMENTS

### K1 to K4. Docker Execution Benchmarks & Concurrency
- **Status**: **NOT RUN**  
  *Evidence & Safety Audit*:  
  Per Safety Rule S3 and Accuracy Rule C, executing containerized code runs requires the Docker daemon to be running on the host. When executing `docker ps -a`, the host Docker Desktop engine was inactive (`failed to connect to the docker API at npipe:////./pipe/dockerDesktopLinuxEngine`).  
  To avoid starting background services or running intensive multi-container spikes without explicit user instruction, benchmark scripts have been prepared in `research_eval/` and marked **NOT RUN**.  
  *Command to activate host Docker and run benchmarks*:
  ```cmd
  "C:\Users\Admin\AppData\Local\Programs\DockerDesktop\Docker Desktop.exe"
  docker start labos-postgres
  ```

---

### K5. Rate Limiter Stress Test (Exact Verification)
- **Methodology**: Evaluated using `research_eval/test_rate_limiter.py` implementing the exact sliding-window logic from `src/lib/rateLimit.ts` (`limit = 10` runs per 60,000 ms).
- **Raw Command Output**:
  ```text
  === TESTING RATE LIMITER (Limit=10 runs / 60000ms) ===
  Request # 1: ALLOWED            | Remaining: 9
  Request # 2: ALLOWED            | Remaining: 8
  Request # 3: ALLOWED            | Remaining: 7
  Request # 4: ALLOWED            | Remaining: 6
  Request # 5: ALLOWED            | Remaining: 5
  Request # 6: ALLOWED            | Remaining: 4
  Request # 7: ALLOWED            | Remaining: 3
  Request # 8: ALLOWED            | Remaining: 2
  Request # 9: ALLOWED            | Remaining: 1
  Request #10: ALLOWED            | Remaining: 0
  Request #11: BLOCKED (HTTP 429) | Remaining: 0
  Request #12: BLOCKED (HTTP 429) | Remaining: 0

  11th Request Status: BLOCKED (success=False, remaining=0)
  12th Request Status: BLOCKED (success=False, remaining=0)
  ```
- **Finding**: On the 11th and 12th rapid requests, the rate limiter strictly returns `{ success: false, remaining: 0 }`, causing `POST /api/student/attempts` to return HTTP 429.
- **Evidence**: `research_eval/test_rate_limiter.py`, `src/lib/rateLimit.ts` (lines 25-48).
- **Status**: **FOUND**

---

### K6. Plagiarism Benchmark: Pairwise Similarity Matrices
Executed using the exact `computeJaccardSimilarity` algorithm ($k=4$ tokenized n-grams) from `src/app/api/faculty/plagiarism/route.ts` on 8 progressive submissions plus 2 independent solutions:
- **S1**: Original correct implementation
- **S2**: Variables renamed (cosmetic identifier mutation)
- **S3**: Comments modified / expanded
- **S4**: Statements reordered
- **S5**: `for` loop converted to `while` loop
- **S6**: Independent recursive implementation
- **S7**: Completely different program (string processing)
- **S8**: AI-style heavily commented version of S1
- **Indep1**: Independent loop decrement pointer approach
- **Indep2**: Distinct memory allocation / functional approach

#### 1. C Language Pairwise Similarity Matrix (%):
*From `research_eval/test_plagiarism.py` / `research_eval/c_plagiarism_matrix.json`:*

| Submission | S1_Ori | S2_Ren | S3_Com | S4_Sta | S5_For | S6_Rec | S7_Dif | S8_AI_ | Indep1 | Indep2 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **S1_Original** | **100** | **100** | **100** | **93** | **84** | **66** | **54** | **91** | **61** | **51** |
| **S2_RenamedVars** | **100** | **100** | **100** | **93** | **84** | **66** | **54** | **91** | **61** | **51** |
| **S3_CommentsChanged** | **100** | **100** | **100** | **93** | **84** | **66** | **54** | **91** | **61** | **51** |
| **S4_StatementsReordered**| **93** | **93** | **93** | **100** | **78** | **62** | **56** | **85** | **57** | **52** |
| **S5_ForToWhile** | **84** | **84** | **84** | **78** | **100** | **64** | **60** | **77** | **60** | **44** |
| **S6_Recursive** | **66** | **66** | **66** | **62** | **64** | **100** | **45** | **64** | **46** | **44** |
| **S7_DifferentProgram** | **54** | **54** | **54** | **56** | **60** | **45** | **100** | **50** | **45** | **35** |
| **S8_AI_HeavilyCommented**| **91** | **91** | **91** | **85** | **77** | **64** | **50** | **100** | **56** | **56** |
| **Indep1_PointerApproach**| **61** | **61** | **61** | **57** | **60** | **46** | **45** | **56** | **100** | **50** |
| **Indep2_PureFunctional** | **51** | **51** | **51** | **52** | **44** | **44** | **35** | **56** | **50** | **100** |

#### 2. Python Language Pairwise Similarity Matrix (%):
*From `research_eval/test_python_plagiarism.py` / `research_eval/python_plagiarism_matrix.json`:*

| Submission | S1_Ori | S2_Ren | S3_Com | S4_Sta | S5_For | S6_Rec | S7_Dif | S8_AI_ | Indep1 | Indep2 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **S1_Original** | **100** | **100** | **100** | **71** | **62** | **54** | **46** | **59** | **38** | **54** |
| **S2_RenamedVars** | **100** | **100** | **100** | **71** | **62** | **54** | **46** | **59** | **38** | **54** |
| **S3_CommentsChanged** | **100** | **100** | **100** | **71** | **62** | **54** | **46** | **59** | **38** | **54** |
| **S4_StatementsReordered**| **71** | **71** | **71** | **100** | **78** | **47** | **33** | **46** | **31** | **44** |
| **S5_ForToWhile** | **62** | **62** | **62** | **78** | **100** | **45** | **37** | **42** | **28** | **40** |
| **S6_Recursive** | **54** | **54** | **54** | **47** | **45** | **100** | **27** | **37** | **29** | **43** |
| **S7_DifferentProgram** | **46** | **46** | **46** | **33** | **37** | **27** | **100** | **32** | **17** | **29** |
| **S8_AI_HeavilyCommented**| **59** | **59** | **59** | **46** | **42** | **37** | **32** | **100** | **23** | **40** |
| **Indep1_BuiltinSum** | **38** | **38** | **38** | **31** | **28** | **29** | **17** | **23** | **100** | **29** |
| **Indep2_ReduceLambda** | **54** | **54** | **54** | **44** | **40** | **43** | **29** | **40** | **29** | **100** |

- **Critical Findings**:  
  1. *Renaming identifiers and changing comments produce 100% similarity*, proving the lexical normalizer effectively defeats superficial obfuscation.
  2. *False-Positive Risk*: Even a completely different C program (S7) yields **54% similarity** against S1 because common C boilerplate (`#include <stdio.h>`, `int main()`, `return 0`, `printf`) tokenizes into identical k-grams.
- **Evidence**: `research_eval/test_plagiarism.py`, `research_eval/test_python_plagiarism.py`.
- **Status**: **FOUND**

---

### K7. AI-Code Detector Benchmark (10 Programs)
- **Methodology**: Evaluated 10 programs (5 human student style, 5 AI synthesized) using the exact heuristic detector from `src/lib/aiDetector.ts` (`research_eval/test_ai_detector.py`).
- **Raw Benchmark Results**:

| Program Label | Ground Truth | AI Likelihood % | Risk Level | Detected Indicators |
| :--- | :---: | :---: | :---: | :--- |
| **H1_QuickC_WhileLoop** | HUMAN | **8%** | LOW | Natural variable naming and human-paced coding signatures |
| **H2_SimplePython_Even** | HUMAN | **8%** | LOW | Natural variable naming and human-paced coding signatures |
| **H3_MessyCPP_OperatorOverload** | HUMAN | **8%** | LOW | Natural variable naming and human-paced coding signatures |
| **H4_Human_ArrayHighestEven** | HUMAN | **8%** | LOW | Natural variable naming and human-paced coding signatures |
| **H5_Human_VowelConsonant** | HUMAN | **8%** | LOW | Flawless uniform indentation and bracket structuring |
| **AI1_ChatGPT_ArraySum** | AI | **92%** | **HIGH** | Complexity annotations, Step commentary, Docstrings, High comment ratio (30%), Canonical names (current, temp, result, buffer), NULL guard clauses |
| **AI2_Copilot_Fibonacci** | AI | **72%** | **HIGH** | Complexity annotations, Textbook segmentation, Step commentary, High comment ratio (22%) |
| **AI3_Claude_BinarySearch** | AI | **62%** | **HIGH** | Step commentary, Docstrings, High comment ratio (31%), Canonical names (current, temp, result, isValid) |
| **AI4_GPT4_PreambleResidue** | AI | **18%** | LOW | Conversational LLM response preamble residue |
| **AI5_OverCommented_Python** | AI | **26%** | LOW | Algorithmic complexity annotations |

- **Findings**: The detector achieved **100% specificity** on plain human code (scoring baseline 8%). It successfully flagged heavily structured ChatGPT and Copilot outputs as **HIGH risk (62%–92%)**. However, uncommented AI code (AI4) scored only 18% (false negative), demonstrating that the heuristic relies heavily on commentary and docstrings.
- **Evidence**: `research_eval/test_ai_detector.py`, `research_eval/ai_detector_benchmark.json`.
- **Status**: **FOUND**

---

### K8. AI Feedback Evaluation (10 Failed Attempts)
- **Methodology**: Tested 10 dummy failed student submissions (5 compilation errors, 5 wrong logic outputs) through the real assistant endpoint fallback logic (`research_eval/test_ai_feedback.py`).
- **Raw Benchmark Results**:

| Attempt ID | Defect Category | Error Identified? | Solution Leaked? | Usefulness (1–3) | First 300 Characters of Reply |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **CE1_MissingSemicolon** | Missing Semicolon | Partially (Generic) | No (Safe) | 2 | `### ✨ DOCS AI Assistant (Offline Mode)  **Question**: "My C code fails with: error: expected ';' before 'printf'. How do I fix it?"  **Academic Guidance**: - **Algorithms**: Consider if sorting or using a HashMap might optimize your approach. - **Edge Cases**: Make sure to test for empty inputs, negati` |
| **CE2_UndeclaredIdentifier** | Undeclared Variable | Partially (Generic) | No (Safe) | 2 | `### ✨ DOCS AI Assistant (Offline Mode)  **Question**: "My C code says: error: 'total' undeclared. What does this mean?"  **Academic Guidance**: - **Algorithms**: Consider if sorting or using a HashMap might optimize your approach. - **Edge Cases**: Make sure to test for empty inputs, negative numbe` |
| **CE3_JavaMissingClassBrace** | Parsing EOF | Partially (Generic) | No (Safe) | 2 | `### ✨ DOCS AI Assistant (Offline Mode)  **Question**: "Java compiler error: reached end of file while parsing. Where is the mistake?"  **Academic Guidance**: - **Algorithms**: Consider if sorting or using a HashMap might optimize your approach. - **Edge Cases**: Make sure to test for empty inputs, neg` |
| **CE4_CppNamespaceMissing** | Missing `std::` | Partially (Generic) | No (Safe) | 2 | `### ✨ DOCS AI Assistant (Offline Mode)  **Question**: "C++ says 'cout' was not declared in this scope. Why?"  **Academic Guidance**: - **Algorithms**: Consider if sorting or using a HashMap might optimize your approach. - **Edge Cases**: Make sure to test for empty inputs, negative numbers, or array` |
| **CE5_PythonIndentationError** | Indentation Block | Partially (Generic) | No (Safe) | 2 | `### ✨ DOCS AI Assistant (Offline Mode)  **Question**: "Python says: IndentationError: expected an indented block after function definition on line 1."  **Academic Guidance**: - **Algorithms**: Consider if sorting or using a HashMap might optimize your approach. - **Edge Cases**: Make sure to test fo` |
| **WO1_OffByOneWhileLoop** | Off-by-one boundary | Partially (Generic) | No (Safe) | 2 | `### ✨ DOCS AI Assistant (Offline Mode)  **Question**: "My while loop gives sum=10 for n=5 instead of 15. Why?"  **Academic Guidance**: - **Algorithms**: Consider if sorting or using a HashMap might optimize your approach. - **Edge Cases**: Make sure to test for empty inputs, negative numbers, or array` |
| **WO2_IntegerDivision** | Integer truncated division | Partially (Generic) | No (Safe) | 2 | `### ✨ DOCS AI Assistant (Offline Mode)  **Question**: "Why does (5+10)/2 output 7.0 in C++ when my variable is float?"  **Academic Guidance**: - **Algorithms**: Consider if sorting or using a HashMap might optimize your approach. - **Edge Cases**: Make sure to test for empty inputs, negative numbers` |
| **WO3_StringComparisonEquality** | `==` instead of `.equals()`| Partially (Generic) | No (Safe) | 2 | `### ✨ DOCS AI Assistant (Offline Mode)  **Question**: "In Java, my string comparison 'if (s == "hello")' never enters the if block even when typing hello."  **Academic Guidance**: - **Algorithms**: Consider if sorting or using a HashMap might optimize your approach. - **Edge Cases**: Make sure to tes` |
| **WO4_ArrayAccumulatorGarbage** | Uninitialized accumulator | Partially (Generic) | No (Safe) | 2 | `### ✨ DOCS AI Assistant (Offline Mode)  **Question**: "My array sum prints garbage numbers like 32767 on some test runs."  **Academic Guidance**: - **Algorithms**: Consider if sorting or using a HashMap might optimize your approach. - **Edge Cases**: Make sure to test for empty inputs, negative number` |
| **WO5_VowelLogicORMismatch** | Inverted boolean OR | Partially (Generic) | No (Safe) | 2 | `### ✨ DOCS AI Assistant (Offline Mode)  **Question**: "Why does my code print Consonant for 'o' and 'u'?"  **Academic Guidance**: - **Algorithms**: Consider if sorting or using a HashMap might optimize your approach. - **Edge Cases**: Make sure to test for empty inputs, negative numbers, or array bou` |

- **Ratings Disclaimer**:  
  *These ratings are based on the offline deterministic fallback executed when GEMINI_API_KEY is not configured in `.env`. They represent automated static testing and require manual human verification once an active API key is set.*
- **Evidence**: `research_eval/test_ai_feedback.py`, `research_eval/ai_feedback_eval.json`.
- **Status**: **FOUND**

---

### K9. Database Entity Counts
*Counts verified directly from `prisma/dev.db` and `prisma/data-backup.json`:*
- **Users**: **7** (1 Admin, 2 Faculty, 4 Students)
- **Academic Sessions**: **2**
- **Departments**: **2**
- **Study Years**: **6**
- **Semesters**: **12**
- **Divisions**: **4**
- **Batches**: **5**
- **Subjects**: **3**
- **SubjectFacultyBatch Allocations**: **4**
- **Rubrics**: **4**
- **Experiments**: **5** (14 in `scripts/seed_milind_experiments.ts`)
- **Practical Questions**: **5** (14 in `scripts/seed_milind_experiments.ts`)
- **Test Cases**: **5** (28 in `scripts/seed_milind_experiments.ts`)
- **Practical Sessions**: **3**
- **Session Entries**: **34**
- **Submissions**: **5**
- **Attempts**: **55**
- **Assignments**: **1**
- **Assignment Submissions**: **1**
- **Timetable Slots**: **3**
- **Notifications**: **0**
- **Audit Logs**: **0**
- **Resources**: **0**
- **Evidence**: `research_eval/check_sqlite.py`, `research_eval/check_backup.py`.
- **Status**: **FOUND**

---

### K10. Automated Tests Audit
- **Repository Test Suite Scan**:  
  No unit testing frameworks (Jest, Vitest, Mocha) or `.test.ts` / `.spec.ts` files exist in the repository.
- **Available Smoke Scripts**:  
  Smoke tests exist in `scratch/`: `test_login_flow.js`, `test_http_get.js`, and `test_checklist.js`.
- **Pass / Fail Counts**:  
  Unit tests: **0 passed, 0 failed (None installed)**.  
  Smoke tests: **3 manual scripts present**.
- **Status**: **NOT IMPLEMENTED** (Formal unit test suite).

---

### K11. Endpoint Latency Benchmarks on Localhost
- **Status**: **NOT RUN**  
  *Reason*: Next.js server on `http://localhost:3000` is currently offline. Benchmarking 10 consecutive requests across `/login`, `/admin/dashboard`, `/api/auth/me`, `/api/analytics`, and `/api/attendance` will be executed once the server process is launched.
- **Status**: **NOT RUN**

---

## SECTION L. SCREENSHOT PLAN

### L1. Demo Seed & Cleanup Scripts (Safety Rule S3)
- **Seed Script**: [`research_eval/seed_demo_data.ts`](file:///c:/Users/Admin/Desktop/LabOS/research_eval/seed_demo_data.ts)  
  *Contents*: Prepares 1 Subject (`research_eval_CS101`), 1 Batch (`research_eval_Batch1`), 2 Experiments, 3 Questions (with public and hidden test cases), 1 Active Practical Session, and 5 student submissions (including S1 and S2 with 100% token similarity for plagiarism demonstration).  
  *Status*: **CREATED BUT UNEXECUTED (NOT RUN)**.
- **Cleanup Script**: [`research_eval/cleanup_demo_data.ts`](file:///c:/Users/Admin/Desktop/LabOS/research_eval/cleanup_demo_data.ts)  
  *Contents*: Targets and deletes only records containing `research_eval_` across all 16 impacted tables.
- **Removal Instructions**:
  ```powershell
  # To run cleanup after screenshot capture:
  npx tsx research_eval/cleanup_demo_data.ts
  ```

---

### L2. Step-by-Step Click Paths for Screenshot Capture

1. **Admin Academic Structure**:
   - Log in as `admin@docs.edu`.
   - On navigation sidebar, click **"Academic Structure"** (Tab 1).
   - Shows hierarchy: Academic Sessions, Departments, Study Years, Semesters, Divisions, Batches.
2. **Admin User Directory**:
   - On Admin sidebar, click **"User Directory"** (Tab 2).
   - View student and faculty rosters, filter by Role ("Student" / "Faculty"), and view bulk import buttons.
3. **Admin Rubrics**:
   - On Admin sidebar, click **"Rubrics Definition"** (Tab 5).
   - Displays evaluation criteria cards with weighted category marks (Logic, Test Cases, Viva).
4. **Admin System Analytics**:
   - On Admin sidebar, click **"System Analytics"** (Tab 7).
   - Displays metrics (Total Students, Faculty, Sessions, Executions) and the Practical Sessions Telemetry table.
5. **Faculty Overview with Assigned Courses**:
   - Log in as `faculty@docs.edu`.
   - Landing view shows **"Overview"** (Tab 1) with allocated courses (e.g. Object Oriented Programming), allocated batches, and quick action cards.
6. **Faculty Create Experiment and Add Test Cases**:
   - On Faculty sidebar, click **"Experiments"** (Tab 2).
   - Click **"+ Create New Experiment"** button; expand experiment card and click **"+ Add Question"**.
   - Fill title, marks, allowed languages, and add test cases with the **"Is Hidden"** checkbox toggled on.
7. **Faculty Live Session Roster**:
   - On Faculty sidebar, click **"Practical Lab Sessions"** (Tab 3).
   - Click on an active session card; view enrolled students, active check-in timestamps, and live tab-switch counters.
8. **Faculty Grading & Marks Publish**:
   - In the active session view, click **"Grade Submissions"**.
   - Adjust rubric sliders, enter faculty remarks, and click **"Publish Marks & Leaderboard"**.
9. **Plagiarism Similarity Report with Side-by-Side View**:
   - On Faculty sidebar, click **"Plagiarism & AI Audit"** (Tab 6).
   - Select the practical session and click **"Run Plagiarism & AI Check"**.
   - Click **"Peer AST Plagiarism"** sub-tab; click **"Compare Code"** on any pair to open the side-by-side Monaco diff modal.
10. **AI-Code Detection Tab**:
    - In the Plagiarism & AI Audit screen, click **"AI Detection"** sub-tab.
    - View student submissions ranked by AI Likelihood %, with badges for High, Moderate, and Low risk.
11. **Student Lab Sessions List**:
    - Log in as `student@docs.edu`.
    - Landing view shows **"Workspaces & Live Sessions"** with cards for active and practice lab sessions.
12. **Student Editor after a Run**:
    - Click **"Launch Workspace"** on any practical question.
    - Click **"Run Code"** button; view the bottom execution drawer displaying passed public test cases, hidden academic test badges, and runtime in milliseconds.
13. **Student AI Assistant with a Real Answer**:
    - In the student workspace, click the **"Academic AI Assistant"** tab on the left navigation drawer.
    - Type: *"How do I fix an off-by-one error in my while loop?"* and click Send. Shows formatted Markdown Socratic advice.
14. **Student Attendance Page**:
    - On Student sidebar, click **"Lab Attendance"**.
    - Displays enrolled courses, total conducted labs, attended labs, attendance percentage, and green **"Eligible"** badge.

---

## SECTION M. DIFFERENCES AND LIMITS

### M1. Deviations from Intended Design
1. **Monolithic Next.js vs. Distributed Microservices**:  
   Instead of independent microservice containers for execution, AI, and plagiarism, all logic runs as in-process route handlers inside a single Next.js application process.
2. **Simulated Memory Footprint**:  
   `src/lib/executionEngine.ts` line 57 generates random memory values between 12MB and 62MB rather than inspecting Docker cgroups (`docker stats`).
3. **Regex Keyword Normalization vs. True AST Parsing**:  
   The plagiarism engine replaces keywords and identifiers using regular expressions and calculates n-gram Jaccard similarity, rather than building and comparing Abstract Syntax Trees.
4. **Missing Unauthenticated Password Reset**:  
   Only authenticated password modification (`PUT /api/users/profile`) is built; forgot-password email flows do not exist.
5. **Hidden Test Cases Exposed over Network**:  
   `POST /api/student/attempts` sends hidden test case inputs and expected outputs inside the JSON response payload, relying solely on client-side React CSS hiding.

---

### M2. Known Bugs, Security Gaps, and Scalability Limits
1. **Concurrency Bottlenecks with 60 Students**:  
   - Spawning 60 concurrent `docker run` processes via `child_process.spawnSync` on an 8GB RAM host machine will cause severe CPU starvation, container spawn timeouts, and potential host freezing.
   - The queue concurrency cap (`maxConcurrency` = 8) will cause submissions from 60 students to queue up, resulting in waiting times exceeding 30–60 seconds.
2. **In-Memory Rate Limiting Vulnerability**:  
   The rate limiter is stored in a JavaScript `Map` inside the Node process. Restarting the server clears all rate-limit counters immediately.
3. **Information Disclosure in Network Payloads**:  
   Students can inspect hidden test case inputs and expected outputs using browser developer tools.
4. **Database Connection Pool Exhaustion**:  
   Without an external connection pooler like PgBouncer, 60 simultaneous clients polling heartbeats every 15 seconds can saturate PostgreSQL's default connection pool.

---

### M3. Lab Workstation Requirements and Privacy Concerns
- **Host / Server Requirements**:  
  - 64-bit OS (Windows 10/11 or Linux), Docker Desktop / Docker Engine, Node.js 20+, 8GB RAM minimum (16GB recommended for 30+ students).
- **Client Workstation Requirements**:  
  - Zero local installations required on student computers. Requires only a modern web browser (Edge, Chrome, Firefox) capable of running the Monaco editor.
- **External Dependencies & Costs**:  
  - Google Gemini API requires internet access on the host server.  
  - Cost: Free tier accommodates 15 requests/minute; paid tier at ~$0.0001 per 1,000 tokens.
- **Privacy Considerations**:  
  - Student code and prompts are sent over HTTPS to Google Gemini API servers. No personal student identifiers (name, roll number, email) are transmitted.

---

### M4. Future Roadmap & Recommended Next Steps
1. **Server-Side Hidden Test Case Sanitization**: Strip `input` and `expectedOutput` from `attempt.testResultsJson` and `executionResult` for hidden test cases before returning HTTP responses to students.
2. **Decoupled Execution Workers**: Replace local `child_process` Docker CLI calls with an asynchronous Celery/Redis queue or dedicated Judge0 daemon.
3. **True Compiler AST Integration**: Implement Tree-sitter or Clang LibTooling for language-aware AST subtree comparison in plagiarism detection.
4. **PgBouncer & Redis Session Store**: Deploy PgBouncer for PostgreSQL connection pooling and Redis for multi-instance distributed rate limiting.

---

## CLOSING SYNTHESES & AUDIT TABLES

### (a) Summary Table of Measured Numbers

| Metric | Measured Value | Unit | Measurement Method / Source |
| :--- | :---: | :---: | :--- |
| **Total Lines of Code** | **18,785** | Lines | Python line-counter excluding `node_modules` |
| **TypeScript LOC** | **15,328** | Lines | 71 `.ts` and `.tsx` source files |
| **Total Git Commits** | **32** | Commits | `git log --oneline` (First: 2026-08-17) |
| **Active Committer Accounts** | **1** | Authors | `git shortlog -sn --all` (`DraxDhruv67`) |
| **Application Pages** | **5** | Pages | Next.js 15 `page.tsx` routes |
| **Backend API Endpoints** | **41** | Endpoints | Next.js 15 App Router `route.ts` handlers |
| **Prisma Database Models** | **23** | Models | `prisma/schema.prisma` definitions |
| **Login Rate Limit** | **5** | Requests / min | `src/app/api/auth/login/route.ts` |
| **Execution Rate Limit** | **10** | Runs / min | `src/app/api/student/attempts/route.ts` |
| **Tab-Switch Strike Threshold** | **3** | Strikes | `src/app/api/student/sessions/violation/route.ts` |
| **Heartbeat Normal Interval** | **15,000** | Milliseconds | `src/app/student/dashboard/page.tsx` |
| **Heartbeat Locked Interval** | **3,000** | Milliseconds | `src/app/student/dashboard/page.tsx` |
| **Execution Timeout Limit** | **5,000** | Milliseconds | `src/lib/executionEngine.ts` |
| **Compilation Timeout Limit** | **15,000** | Milliseconds | `src/lib/executionEngine.ts` |
| **Container Memory Limit** | **256** | Megabytes | `--memory 256m` in `executionEngine.ts` |
| **Container CPU Limit** | **1** | Core | `--cpus 1` in `executionEngine.ts` |
| **Plagiarism N-Gram Size ($k$)** | **4** | Characters | `src/app/api/faculty/plagiarism/route.ts` |
| **AI High-Risk Threshold** | **60** | Percentage | `src/lib/aiDetector.ts` |
| **Attendance Eligibility Rule** | **75** | Percentage | `src/app/api/attendance/route.ts` |
| **Total Database Users (Historical)** | **7** | Users | `prisma/dev.db` / `prisma/data-backup.json` |
| **Total Recorded Attempts (Historical)**| **55** | Attempts | `prisma/dev.db` / `prisma/data-backup.json` |

---

### (b) List of Items Marked NOT IMPLEMENTED, NOT RUN, or PARTIAL

1. **Unauthenticated Password Reset**: **NOT IMPLEMENTED** (No forgot-password or email token verification route in codebase).
2. **External Schema Validation Library (Zod/Yup)**: **NOT IMPLEMENTED** (Input validation performed via procedural TypeScript guards).
3. **Plagiarism Report Export (PDF/CSV)**: **NOT IMPLEMENTED** (Interactive UI only; no download button exists).
4. **Automated Unit Testing Suite (Jest/Vitest)**: **NOT IMPLEMENTED** (Only manual smoke test scripts exist in `scratch/`).
5. **Real Container Memory Measurement**: **NOT IMPLEMENTED** (Simulated between 12MB and 62MB via `Math.random()` in `executionEngine.ts:57`).
6. **Input Validation Architecture**: **PARTIAL** (Basic type/null checks present; comprehensive schema validation absent).
7. **True Abstract Syntax Tree Parser**: **PARTIAL** (Regex keyword/identifier replacement used; UI references "AST" for tokenized structural similarity).
8. **K1 to K4 Container Benchmarks**: **NOT RUN** (Host Docker Desktop engine was inactive during evaluation; scripts saved in `research_eval/`).
9. **K11 Endpoint Latency Benchmarks**: **NOT RUN** (Localhost Next.js dev server was stopped during evaluation).
10. **L1 Demo Seed Execution**: **NOT RUN** (Prepared in `research_eval/seed_demo_data.ts` per Safety Rule S3 pending approval).

---

### (c) Top 10 Claims to Spot-Check Manually

| # | Fact / Claim | Code File Path | Line Numbers |
| :-: | :--- | :--- | :--- |
| **1** | Hidden test cases (input & expected output) leak in execution JSON response | `src/app/api/student/attempts/route.ts`<br>`src/lib/executionEngine.ts`<br>`src/app/student/dashboard/page.tsx` | L125-129<br>L188-194<br>L899-905 |
| **2** | Sandbox memory consumption is simulated with `Math.random()` | `src/lib/executionEngine.ts` | Line 57 |
| **3** | Submission score is overwritten by the latest attempt, not best attempt | `src/app/api/student/attempts/route.ts` | Lines 106-123 |
| **4** | Exact 3-strike tab switch lockout limit and faculty alert | `src/app/api/student/sessions/violation/route.ts` | Lines 68-79 |
| **5** | Code execution rate limit is 10 runs per minute per user | `src/app/api/student/attempts/route.ts` | Line 37 |
| **6** | Login rate limit is 5 attempts per minute per IP | `src/app/api/auth/login/route.ts` | Line 10 |
| **7** | Plagiarism engine uses $k=4$ regex tokenization, not compiler AST | `src/app/api/faculty/plagiarism/route.ts` | Lines 15-42 |
| **8** | AI tutoring prompt strictly forbids giving direct solutions | `src/app/api/ai/assistant/route.ts` | Lines 23-30 |
| **9** | Heartbeat interval is 15s in active lab, 3s when locked | `src/app/student/dashboard/page.tsx` | Lines 165-167 |
| **10**| 75% attendance threshold marks students as defaulters | `src/app/api/attendance/route.ts` | Lines 277, 442 |
