# -*- coding: utf-8 -*-
"""
DOCS (Digital Online Coding System) - Developer Manual Generator
Generates:
1. DOCS_Developer_Manual.md (Root and docs/)
2. DOCS_Developer_Manual.docx (Root and docs/)
3. Brain Artifact
"""

import os
import sys

# Ensure research_eval is on sys.path to reuse parse_markdown_to_docx
sys.path.append(os.path.abspath('research_eval'))
from generate_research_docx import parse_markdown_to_docx

dev_manual_content = """# Digital Online Coding System (DOCS) - Developer & Technical Architecture Manual

**Document Classification:** Technical Architecture & Developer Reference  
**Project Platform:** DOCS (Digital Online Coding System / LabOS)  
**Academic Year:** 2026 – 2027  
**Platform Version:** v2.4.0 (Production Stable)  
**Project Guide:** Dr. G. V. Patil  
**Target Audience:** Software Engineers, System Architects, DevOps Engineers, Lab Administrators  

---

## Table of Contents
1. [Architectural Overview & System Design](#1-architectural-overview--system-design)
2. [Technology Stack & Runtime Specifications](#2-technology-stack--runtime-specifications)
3. [Project Directory & Source Code Taxonomy](#3-project-directory--source-code-taxonomy)
4. [Database Architecture & Schema Deep Dive](#4-database-architecture--schema-deep-dive)
5. [Authentication, Authorization & Role-Based Access Control (RBAC)](#5-authentication-authorization--role-based-access-control-rbac)
6. [Docker Sandbox Code Execution Engine Deep-Dive](#6-docker-sandbox-code-execution-engine-deep-dive)
7. [AI Feedback & Plagiarism Detection Subsystems](#7-ai-feedback--plagiarism-detection-subsystems)
8. [Anti-Malpractice & Real-Time Monitoring Subsystem](#8-anti-malpractice--real-time-monitoring-subsystem)
9. [Comprehensive REST API Reference](#9-comprehensive-rest-api-reference)
10. [Local Development & Quickstart Setup](#10-local-development--quickstart-setup)
11. [Testing, Benchmarking & Security Hardening](#11-testing-benchmarking--security-hardening)
12. [Production Deployment, DevOps & Maintenance](#12-production-deployment-devops--maintenance)

---

## 1. Architectural Overview & System Design

### 1.1 High-Level Multi-Tier Architecture
The **Digital Online Coding System (DOCS)** is engineered as a cloud-native, multi-tier web application designed to handle high-concurrency coding practicals within educational institutions. The platform follows a decoupled, resilient architecture:

```text
+---------------------------------------------------------------------------------+
|                                PRESENTATION LAYER                               |
|   +-----------------------+ +-----------------------+ +---------------------+   |
|   |    Admin Dashboard    | |   Faculty Dashboard   | |  Student Workspace  |   |
|   |  (Hierarchy/Reports)  | |  (Proctor/Grading/AI) | | (Monaco Editor/IDE) |   |
|   +-----------------------+ +-----------------------+ +---------------------+   |
|                     React 18 / Tailwind CSS / Lucide Icons / Monaco             |
+---------------------------------------------------------------------------------+
                                       |
                                       | HTTPS / JSON (REST API)
                                       v
+---------------------------------------------------------------------------------+
|                             APPLICATION & API LAYER                             |
|                           Next.js 14 App Router (Node.js)                       |
|   +-----------------+ +-------------------+ +-------------------+ +-----------+ |
|   | Auth & RBAC     | | Academic Manager  | | Session & Proctor | | AI Engine | |
|   | (Cookies / JWT) | | (Batches/Courses) | | (Heartbeat/Locks) | | (Gemini)  | |
|   +-----------------+ +-------------------+ +-------------------+ +-----------+ |
|                                       |                                         |
|                   +-------------------+-------------------+                     |
|                   |                                       |                     |
|                   v                                       v                     |
|   +-------------------------------+       +-------------------------------+     |
|   |   PostgreSQL Data Layer       |       | Execution Queue Manager       |     |
|   |   (Prisma ORM 5.x Client)     |       | (FIFO CPU-Bounded Concurrency)|     |
+---|-------------------------------|-------|-------------------------------|-----+
    |                               |       |                               |
    v                               v       v                               v
+--------------------+   +-----------------------+   +----------------------------+
|  PostgreSQL 15 DB  |   | Docker Engine Sandbox |   |   External Cloud Services  |
| (Docker Container) |   | (Isolated Containers) |   | - Google Gemini 2.5 Flash  |
| - Users & Batches  |   | - gcc:latest (C/C++)  |   | - AWS S3 / Local Storage   |
| - Sessions & Tests |   | - python:3.10-slim    |   | - Cloudflare Tunnels       |
| - Attempts & Audit |   | - openjdk-17-alpine   |   +----------------------------+
+--------------------+   +-----------------------+
```

### 1.2 Core Architectural Principles
1. **Zero-Trust Execution Isolation:** Untrusted student-submitted source code is never executed directly on the host operating system. Every compilation and execution cycle runs inside a fresh, transient Docker container with disabled networking (`--network none`), bounded memory (`--memory 256m`), throttled CPU quota (`--cpus 1`), and automatic teardown (`--rm`).
2. **CPU-Bounded Asynchronous Queueing:** To prevent host freeze during synchronous lab examinations, code submissions pass through a memory-safe execution queue (`ExecutionQueueManager`) capped between 2 and 8 concurrent containers based on host CPU availability.
3. **Dual-Tier Test Suite Architecture:** Test cases are partitioned into formative visible test cases and concealing hidden test cases. Hidden test case inputs and expected outputs are redacted server-side, preventing client-side network inspection while preserving binary pass/fail verification.
4. **Resilient AI Degraded Mode:** Socratic AI hints utilize Google Gemini 2.5 Flash with strict educational system instructions. In the event of network disruption or unconfigured API keys, the system seamlessly falls back to a deterministic rule-based heuristic advisor.

---

## 2. Technology Stack & Runtime Specifications

| Layer / Subsystem | Technology | Version | Purpose & Description |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | Next.js (App Router) | 14.2.x | Full-stack React framework with SSR and client components |
| **Language** | TypeScript | 5.x | Strict static typing across client, server, and schema definitions |
| **UI & Styling** | Tailwind CSS & PostCSS | 3.4.x | Utility-first responsive CSS styling with custom theme variables |
| **Icons & UI Primitives** | Lucide React | 0.441.x | Modern UI icons across dashboard navigation and status widgets |
| **Code Editor Component**| Monaco Editor / Custom | Latest | In-browser syntax highlighting, bracket matching, indentation |
| **Database Engine** | PostgreSQL | 15.19-alpine| Enterprise relational database running in Docker container |
| **Object-Relational Map**| Prisma ORM | 5.20.x | Type-safe query builder, automated migrations, and schema generator|
| **Sandboxed Execution** | Docker Engine & CLI | 26.x - 29.x| Isolated ephemeral container runtime for multi-language execution|
| **AI LLM Engine** | Google GenAI SDK | 0.1.1+ | Official SDK connecting to `gemini-2.5-flash` for Socratic hints |
| **Reverse Proxy** | Nginx Alpine | 1.25.x | Static file caching, reverse proxy, SSL termination |
| **Tunneling / Ingress** | Cloudflare Tunnel | Latest | Secure external HTTPS ingress without exposing local firewall ports |

---

## 3. Project Directory & Source Code Taxonomy

```text
LabOS/
├── .exec-tmp/                  # Transient directory for Docker volume mounts (auto-cleaned)
├── docs/                       # Project architecture, technical audits, and manuals
│   ├── audit/                  # End-to-end security and functionality scorecard audits
│   ├── DOCS_User_Manual.md     # Official User Manual
│   └── DOCS_Developer_Manual.md# Technical Architecture & Developer Reference
├── nginx/                      # Nginx reverse proxy configuration files
├── prisma/
│   ├── schema.prisma           # 18-model relational schema definition
│   └── migrations/             # Generated SQL migration history
├── public/                     # Static assets, logos, and icons
├── research_eval/              # Empirical research harnesses, benchmarks, and JSON test outputs
├── scripts/                    # Maintenance, seeding, and documentation generator scripts
├── src/
│   ├── app/                    # Next.js App Router (Pages, Layouts, and API Routes)
│   │   ├── admin/dashboard/    # Administrator dashboard views
│   │   ├── api/                # REST API route handlers
│   │   │   ├── admin/          # Admin CRUD (hierarchy, users, rubrics, subjects, timetable)
│   │   │   ├── ai/assistant/   # Google Gemini 2.5 Flash Socratic assistant handler
│   │   │   ├── auth/           # Authentication endpoints (login, logout, me)
│   │   │   ├── faculty/        # Faculty endpoints (experiments, questions, plagiarism, sessions)
│   │   │   ├── student/        # Student endpoints (sessions, entry, attempts, heartbeat)
│   │   │   └── v1/code/run/    # Direct execution API
│   │   ├── faculty/dashboard/  # Faculty dashboard views
│   │   ├── student/dashboard/  # Student workspace and coding environment
│   │   ├── login/              # Unified authentication portal
│   │   └── layout.tsx          # Root HTML layout and provider wrappers
│   ├── components/             # Reusable UI component library
│   │   ├── Navbar.tsx          # Global top navigation bar
│   │   ├── SidebarLayout.tsx   # Role-based responsive navigation layout
│   │   └── TimetableMonthView.tsx # Interactive timetable calendar component
│   └── lib/                    # Core backend libraries and singleton services
│       ├── aiDetector.ts       # 5-point heuristic and LLM AI-code detection engine
│       ├── auth.ts             # Session verification, password hashing, RBAC guards
│       ├── executionEngine.ts  # Low-level Docker spawn, compile, and execute logic
│       ├── executionQueue.ts   # Asynchronous FIFO job queue with CPU concurrency capping
│       ├── prisma.ts           # Singleton Prisma client connection manager
│       ├── rateLimit.ts        # In-memory IP rate limiter
│       ├── storage.ts          # Local and S3 file upload abstractions
│       └── utils.ts            # Class merging and string formatting utilities
├── docker-compose.yml          # Multi-container orchestration (web, postgres, nginx)
├── Dockerfile                  # Production Next.js container build specification
├── package.json                # Project dependencies and script declarations
├── start-labos.bat             # Windows one-click startup automation script
└── tsconfig.json               # TypeScript compiler configuration
```

---

## 4. Database Architecture & Schema Deep Dive

### 4.1 Relational Entity Overview
The relational schema in `prisma/schema.prisma` is composed of **18 models** organized into four operational subsystems:

```text
+-----------------------+     1:N     +-----------------------+     1:N     +-----------------------+
|    AcademicSession    | ----------> |       StudyYear       | ----------> |       Semester        |
+-----------------------+             +-----------------------+             +-----------------------+
                                                  |                                     |
                                                  v 1:N                                 v 1:N
+-----------------------+             +-----------------------+             +-----------------------+
|      Department       | ----------> |       Division        | ----------> |         Batch         |
+-----------------------+             +-----------------------+             +-----------------------+
            |                                                                           |
            v 1:N                                                                       v 1:N
+-----------------------+             +-----------------------+             +-----------------------+
|        Subject        | ----------> |  SubjectFacultyBatch  | <---------- |         User          |
+-----------------------+             +-----------------------+             +-----------------------+
            |                                                                           |
            v 1:N                                                                       v 1:N
+-----------------------+             +-----------------------+             +-----------------------+
|      Experiment       | ----------> |   PracticalSession    | ----------> |     SessionEntry      |
+-----------------------+             +-----------------------+             +-----------------------+
            |                                     |                                     |
            v 1:N                                 v 1:N                                 v 1:N
+-----------------------+             +-----------------------+             +-----------------------+
|   PracticalQuestion   | ----------> |        Attempt        | <---------- |      Submission       |
+-----------------------+             +-----------------------+             +-----------------------+
            |
            v 1:N
+-----------------------+
|       TestCase        |
+-----------------------+
```

### 4.2 Data Model Definitions
1. **User:** Central identity table.
   - `id`: UUID (Primary Key).
   - `email`: String (Unique, institutional identifier).
   - `passwordHash`: String (Hashed password).
   - `role`: Enum string (`ADMIN`, `FACULTY`, `STUDENT`).
   - `rollNo`: Optional student roll number; `employeeId`: Optional faculty identifier.
   - Foreign Keys: `departmentId` (SetNull on delete), `batchId` (SetNull on delete).
2. **Academic Hierarchy (`AcademicSession`, `Department`, `StudyYear`, `Semester`, `Division`, `Batch`):
   - Cascading foreign keys ensure referential integrity when an academic entity is removed.
3. **Subject & SubjectFacultyBatch:**
   - `SubjectFacultyBatch` provides a unique compound key `@@unique([subjectId, batchId, facultyId])` mapping instructors to specific laboratory batches.
4. **Rubric:**
   - Stores qualitative assessment rubrics. `criteriaJson` stores an array of criteria objects: `[{"category": "Program", "marks": 5}, {"category": "Output", "marks": 3}, {"category": "Viva", "marks": 2}]`.
5. **Experiment & PracticalQuestion:**
   - `Experiment`: Represents an academic laboratory syllabus assignment.
   - `PracticalQuestion`: Stores problem title, description, `difficulty` (`EASY`, `MEDIUM`, `HARD`), `allowedLanguagesJson` (e.g., `["c", "cpp", "java", "python"]`), and `marks` (default 10.0).
6. **TestCase:**
   - `questionId`: Cascade link to `PracticalQuestion`.
   - `input`: String standard input passed to `stdin`.
   - `expectedOutput`: String expected standard output.
   - `isHidden`: Boolean flag. If `true`, input and expected output are sanitized before client delivery.
7. **PracticalSession & SessionEntry:**
   - `PracticalSession`: Live lab event linking Subject, Experiment, Batch, and Faculty.
   - `SessionEntry`: Tracks individual student presence, `joinedAt`, `lastActiveAt`, `tabSwitchCount`, and `isLocked`.
8. **Attempt & Submission:**
   - `Attempt`: Ephemeral record for each "Run" or "Submit" execution. Stores code snapshot, language, execution status (`PASSED`, `FAILED`, `COMPILATION_ERROR`, `RUNTIME_ERROR`), `executionTime`, `memoryUsed`, `testResultsJson`, and `score`.
   - `Submission`: Final graded record per student per session, including `totalScore`, `rubricScoresJson`, and `plagiarismScore`.
9. **Assignment & AssignmentSubmission:**
   - Handles asynchronous project and homework dropboxes with late penalties.
10. **AuditLog:**
    - Records security-sensitive operations: `action` (`LOGIN`, `SUBMIT_CODE`, `CREATE_QUESTION`, `PUBLISH_MARKS`, `PLAGIARISM_CHECK`, `STRUCTURE_CHANGE`), `details` (JSON), `ipAddress`, and timestamp.

---

## 5. Authentication, Authorization & Role-Based Access Control (RBAC)

### 5.1 Authentication Flow
Authentication is implemented in `src/lib/auth.ts`:
1. **Login (`POST /api/auth/login`):** Validates email and plaintext password against `User.passwordHash`.
2. **Session Generation:** Upon successful authentication, the server generates a signed session token containing user ID, role, and email.
3. **Cookie Setting:** The token is set in an `HTTP-Only`, `SameSite=Lax`, `Secure` (in production) cookie named `auth-token`.
4. **Session Retrieval (`getCurrentUser()`):** Server components and route handlers call `await getCurrentUser()`, which extracts and verifies the cookie, returning the authenticated user object or `null`.

### 5.2 RBAC Guard Patterns
Route handlers enforce authorization at the entry point of every sensitive endpoint:

```typescript
// Example from src/app/api/faculty/sessions/route.ts
const user = await getCurrentUser();
if (!user || user.role !== 'FACULTY') {
  return NextResponse.json({ error: 'Unauthorized: Faculty access required' }, { status: 401 });
}
```

---

## 6. Docker Sandbox Code Execution Engine Deep-Dive

### 6.1 Subsystem Architecture
The execution engine is split into two specialized modules:
1. `src/lib/executionEngine.ts`: Manages temporary workspace filesystem generation, Docker process spawning, compilation handling, standard I/O piping, and output extraction.
2. `src/lib/executionQueue.ts`: Controls asynchronous concurrency via a FIFO job queue to prevent CPU saturation on the host server.

### 6.2 The Execution Lifecycle
When a code execution request arrives:
1. **Queue Enqueueing:** The request is converted into an `ExecutionJob` and pushed to `executionQueue`. If the queue exceeds 1,000 jobs, it rejects the request to prevent memory exhaustion.
2. **Workspace Creation:** `executeCode()` creates an ephemeral directory under `.exec-tmp/session-<uuid>`.
3. **File Serialization:** The student's code is written to disk (e.g., `solution.c`, `Main.java`, `solution.py`).
4. **Compilation Phase (If Applicable):**
   - For compiled languages (C, C++, Java), Docker launches the compiler container.
   - The directory is mounted via `-v ${tmpDir}:/app`.
   - Compilation has a strict **15-second timeout**. If compilation fails, stderr is captured, `overallStatus` is set to `COMPILATION_ERROR`, and the job completes immediately without running test cases.
5. **Execution & Test Case Loop:**
   - For each test case, Docker runs an isolated container.
   - **Isolation Flags:**
     ```bash
     docker run --rm -i \
       --network none \
       --memory 256m \
       --cpus 1 \
       -v /host/path/.exec-tmp/session-uuid:/app \
       -w /app \
       <container-image> <run-command>
     ```
   - Standard input is piped via Node.js `spawnSync` input buffer.
   - Execution is bounded by a **5,000ms timeout**. If exceeded, the process is terminated and flagged as `RUNTIME_ERROR`.
6. **Verdict & Whitespace Normalization:** Program output is normalized (stripping trailing `\r\n` and spaces) and compared against `expectedOutput`.
7. **Directory Teardown:** The temporary workspace folder in `.exec-tmp` is recursively deleted.

### 6.3 Multi-Language Container Runtime Matrix

| Language | Identifier | Docker Image | Compilation Command | Execution Command |
| :--- | :--- | :--- | :--- | :--- |
| **C** | `c` | `gcc:latest` | `gcc solution.c -o solution` | `./solution` |
| **C++** | `cpp`, `c++` | `gcc:latest` | `g++ solution.cpp -o solution` | `./solution` |
| **Java** | `java` | `eclipse-temurin:17-jdk-alpine` | `javac Main.java` | `java Main` |
| **Python** | `python`, `py` | `python:3.10-slim` | *None (Interpreted)* | `python solution.py` |
| **JavaScript**| `javascript`, `js`, `node`| `node:18-alpine` | *None (Interpreted)* | `node solution.js` |

### 6.4 Concurrency Control (`ExecutionQueueManager`)
To ensure stability on diverse hardware configurations, `ExecutionQueueManager` dynamically adapts its concurrency limit based on host CPU cores:
$$\text{maxConcurrency} = \min(\max(N_{\text{CPUs}}, 2), 8)$$
- On an 8-core CPU, up to 8 containers can run simultaneously.
- If additional requests arrive while all workers are busy, jobs remain in the FIFO queue and are drained as active containers terminate.

---

## 7. AI Feedback & Plagiarism Detection Subsystems

### 7.1 Google Gemini Socratic Assistant (`src/app/api/ai/assistant/route.ts`)
The AI assistant uses the `@google/genai` SDK targeting model `gemini-2.5-flash`:
- **System Instruction:** Calibrates the LLM to act strictly as an academic tutor. It instructs the model to explain algorithms, suggest debugging angles, and clarify compiler messages while strictly forbidding ready-to-paste code solutions.
- **Deterministic Offline Fallback:** If `GEMINI_API_KEY` is absent or the API returns HTTP 403/429/500, the route handler intercepts the exception and returns structured heuristic guidance, ensuring the student workspace never crashes.

### 7.2 Structural Source-Code Plagiarism Engine (`src/app/api/faculty/plagiarism/route.ts`)
The plagiarism engine implements an AST-like tokenized Jaccard similarity algorithm:
1. **Comment & Literal Stripping:** Removes all multi-line (`/* */`) and single-line (`//`, `#`) comments and string literals.
2. **Identifier Normalization:** Replaces programming keywords with `TOK_KEY` and all identifiers/variables with `VAR`.
3. **K-Gram Generation:** Extracts sliding character window sets of length $k=4$.
4. **Jaccard Similarity Index:**
   $$J(A, B) = \frac{|A \cap B|}{|A \cup B|} \times 100$$
5. Computes a complete symmetric similarity matrix across all student submissions in the practical session.

### 7.3 Heuristic AI-Code Detection (`src/lib/aiDetector.ts`)
The `heuristicAICheck()` function computes an **AI Likelihood Score (0–100%)** based on five weighted indicators:
1. **Explanatory Comment Patterns (+18%):** Regex matching Big-O notations, textbook block comments (`// base case`, `// driver code`), and formal docstrings.
2. **Comment Density Ratio (+20%):** Flagged if comment lines exceed 35% of total source lines (rare in timed lab environments).
3. **Canonical LLM Variable Naming (+16%):** Detects excessive textbook names: `current`, `temp`, `result`, `buffer`, `visited`, `matrix`, `dummyNode`.
4. **Defensive Guard Clauses (+14%):** Flags defensive null/pointer safety checks rarely written by beginner students under timed pressure.
5. **Indentation Uniformity (+10%):** Flags perfect 4-space consistency across complex nested blocks.

---

## 8. Anti-Malpractice & Real-Time Monitoring Subsystem

The anti-malpractice engine provides real-time proctoring for live practical sessions:
1. **Client Event Listeners:**
   - In `src/app/student/dashboard/page.tsx`, listeners monitor `visibilitychange` and `window.onblur`.
   - When a tab-switch occurs, the client triggers a POST request to `/api/student/sessions/violation`.
2. **Violation Recording:**
   - Increments `SessionEntry.tabSwitchCount`.
   - If `tabSwitchCount >= 3`, the server sets `SessionEntry.isLocked = true`.
3. **Lockout Enforcement:**
   - The student workspace disables editor input and execution controls, presenting a persistent lockout banner.
4. **Heartbeat Synchronization:**
   - Every 15 seconds, the student client sends a heartbeat to `/api/student/sessions/heartbeat` updating `lastActiveAt`.
5. **Faculty Remote Unlock:**
   - Supervising faculty view live violation counters on `/faculty/dashboard`.
   - Clicking **Unlock Student** calls `POST /api/faculty/sessions/unlock`, resetting `isLocked = false` and enabling the student to resume work.

---

## 9. Comprehensive REST API Reference

### 9.1 Authentication Endpoints

#### `POST /api/auth/login`
- **Access:** Public
- **Request Body:**
  ```json
  { "email": "student@docs.edu", "password": "password123" }
  ```
- **Response (200 OK):**
  ```json
  { "user": { "id": "uuid", "email": "student@docs.edu", "name": "John Doe", "role": "STUDENT" } }
  ```
- **Status Codes:** 200 (Success), 400 (Bad Request), 401 (Invalid Credentials).

#### `POST /api/auth/logout`
- **Access:** Authenticated
- **Response (200 OK):** Clears `auth-token` cookie.

#### `GET /api/auth/me`
- **Access:** Authenticated
- **Response (200 OK):** Returns current authenticated user record with department and batch relations.

---

### 9.2 Student Endpoints

#### `GET /api/student/subjects`
- **Access:** Student
- **Description:** Returns all enrolled subjects for the student's assigned batch, along with active experiments and assignments.

#### `POST /api/student/sessions/entry`
- **Access:** Student
- **Request Body:** `{ "sessionId": "session-uuid" }`
- **Description:** Records student entry into a live practical session and logs attendance timestamp.

#### `POST /api/student/sessions/heartbeat`
- **Access:** Student
- **Request Body:** `{ "sessionId": "session-uuid" }`
- **Description:** 15-second heartbeat updating `SessionEntry.lastActiveAt`.

#### `POST /api/student/sessions/violation`
- **Access:** Student
- **Request Body:** `{ "sessionId": "session-uuid" }`
- **Description:** Increments tab-switch count; triggers session lockout upon reaching 3 violations.

#### `POST /api/student/attempts`
- **Access:** Student
- **Request Body:**
  ```json
  {
    "sessionId": "session-uuid",
    "questionId": "question-uuid",
    "code": "def solve(): ...",
    "language": "python"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "status": "PASSED",
    "executionTime": 420,
    "memoryUsed": 24,
    "score": 10.0,
    "testResults": [
      { "input": "5", "expectedOutput": "25", "actualOutput": "25", "passed": true, "isHidden": false },
      { "input": "[HIDDEN]", "expectedOutput": "[HIDDEN]", "actualOutput": "[PASSED]", "passed": true, "isHidden": true }
    ],
    "aiSuggestions": "Excellent execution! Code passed all test cases."
  }
  ```

---

### 9.3 Faculty Endpoints

#### `POST /api/faculty/experiments`
- **Access:** Faculty
- **Request Body:** `{ "subjectId": "uuid", "experimentNo": 1, "title": "Binary Trees", "description": "..." }`
- **Description:** Creates a new course experiment.

#### `POST /api/faculty/questions`
- **Access:** Faculty
- **Request Body:**
  ```json
  {
    "experimentId": "uuid",
    "title": "Inorder Traversal",
    "description": "...",
    "difficulty": "MEDIUM",
    "allowedLanguagesJson": "[\"c\",\"cpp\",\"java\",\"python\"]",
    "marks": 10.0,
    "testCases": [
      { "input": "3\\n1 2 3", "expectedOutput": "1 2 3", "isHidden": false },
      { "input": "5\\n5 4 3 2 1", "expectedOutput": "1 2 3 4 5", "isHidden": true }
    ]
  }
  ```

#### `POST /api/faculty/sessions`
- **Access:** Faculty
- **Request Body:** `{ "subjectId": "uuid", "experimentId": "uuid", "batchId": "uuid", "startTime": "...", "endTime": "..." }`
- **Description:** Schedules a new practical laboratory session.

#### `POST /api/faculty/sessions/unlock`
- **Access:** Faculty
- **Request Body:** `{ "sessionId": "uuid", "studentId": "uuid" }`
- **Description:** Overrides and clears malpractice lockout for a student.

#### `POST /api/faculty/plagiarism`
- **Access:** Faculty
- **Request Body:** `{ "sessionId": "uuid" }`
- **Description:** Runs tokenized Jaccard similarity and heuristic AI detection across all submissions.

---

### 9.4 Administrator Endpoints

#### `POST /api/admin/academic-sessions`
- **Access:** Admin
- **Request Body:** `{ "yearRange": "2026-2027", "isCurrent": true }`

#### `POST /api/admin/departments`
- **Access:** Admin
- **Request Body:** `{ "code": "CSE-DS", "name": "Computer Science & Engineering (Data Science)" }`

#### `POST /api/admin/users`
- **Access:** Admin
- **Request Body:** `{ "email": "prof@docs.edu", "name": "Dr. Smith", "role": "FACULTY", "employeeId": "EMP01", "departmentId": "uuid" }`

#### `POST /api/admin/import`
- **Access:** Admin
- **Request Body:** Multipart form data containing CSV user roster.

#### `GET /api/admin/system/queue`
- **Access:** Admin
- **Description:** Returns real-time execution queue telemetry (`queuedJobs`, `activeJobs`, `maxConcurrency`, `totalProcessed`).

---

## 10. Local Development & Quickstart Setup

### 10.1 System Prerequisites
- **Node.js:** v18.17.0 or higher (v20+ recommended).
- **Docker Desktop:** Running on Windows / macOS / Linux with Linux container mode enabled.
- **PostgreSQL:** v15+ (can run locally or via provided `docker-compose.yml`).
- **Python:** v3.10+ (for documentation and benchmark generators).

### 10.2 Installation Step-by-Step
1. **Clone Repository:**
   ```bash
   git clone https://github.com/DraxDhruv67/DOCS---LabAI.git
   cd DOCS---LabAI
   ```
2. **Install Node Dependencies:**
   ```bash
   npm install
   ```
3. **Configure Environment Variables (`.env`):**
   Create a `.env` file in the project root:
   ```env
   DATABASE_URL="postgresql://labos:labos_secure_password@localhost:5432/labos?schema=public"
   JWT_SECRET="super-secret-jwt-key-replace-in-production"
   GEMINI_API_KEY="your-google-ai-studio-api-key"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ```
4. **Initialize Database:**
   ```bash
   # Start PostgreSQL container via docker-compose
   docker-compose up -d postgres
   
   # Push schema to database
   npx prisma db push
   
   # Generate Prisma client
   npx prisma generate
   ```
5. **Pre-Pull Execution Container Images:**
   ```bash
   docker pull gcc:latest
   docker pull python:3.10-slim
   docker pull eclipse-temurin:17-jdk-alpine
   docker pull node:18-alpine
   ```
6. **Launch Development Server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your web browser.

---

## 11. Testing, Benchmarking & Security Hardening

### 11.1 Static Validation & Type Safety
Run the TypeScript compiler to ensure 100% type coverage without emitting files:
```bash
npx tsc --noEmit
```

### 11.2 Automated Research Benchmarks
The `research_eval/` directory contains automated test suites developed for empirical platform verification:
- `research_eval/run_task_t1.ts`: Evaluates compilation and execution correctness across 24 standard C, C++, Python, and Java test programs.
- `research_eval/run_task_t2.ts`: Validates edge-case containment: infinite loops, memory ceilings, network isolation (`--network none`), and fork bomb defenses.
- `research_eval/run_task_t3.ts`: Measures latency percentiles across cold and warm container executions.
- `research_eval/run_task_t4.ts`: Tests queue concurrency under parallel workloads (1, 3, 5, 10 jobs).

### 11.3 Security Hardening Checklist
- **Hidden Test Case Redaction:** Ensure `src/app/api/student/attempts/route.ts` strips `input` and `expectedOutput` for all test cases where `isHidden === true`.
- **Docker Mount Security:** Mount temporary directories read-only (`:ro`) when writing is not required.
- **SQL Injection Prevention:** Never construct raw SQL strings; use Prisma parameterized queries exclusively.
- **Rate Limiting:** Protect public endpoints (`/api/auth/login`, `/api/v1/code/run`) using `src/lib/rateLimit.ts`.

---

## 12. Production Deployment, DevOps & Maintenance

### 12.1 Multi-Container Docker Compose Deployment
DOCS includes a production-grade `docker-compose.yml` orchestrating the full application stack:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: labos-postgres
    restart: always
    environment:
      POSTGRES_USER: labos
      POSTGRES_PASSWORD: labos_secure_password
      POSTGRES_DB: labos
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  web:
    build: .
    container_name: labos-web
    restart: always
    environment:
      DATABASE_URL: postgresql://labos:labos_secure_password@postgres:5432/labos?schema=public
      NODE_ENV: production
    ports:
      - "3000:3000"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock # Allows container spawning
    depends_on:
      - postgres

  nginx:
    image: nginx:alpine
    container_name: labos-nginx
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/conf.d:/etc/nginx/conf.d
      - ./nginx/ssl:/etc/nginx/ssl
    depends_on:
      - web

volumes:
  pgdata:
```

### 12.2 Database Backup & Disaster Recovery
- **Automated Backup Command:**
  ```bash
  docker exec -t labos-postgres pg_dumpall -c -U labos > /backup/docs_backup_$(date +%Y%m%d_%H%M%S).sql
  ```
- **Database Restoration Command:**
  ```bash
  cat /backup/docs_backup_YYYYMMDD_HHMMSS.sql | docker exec -i labos-postgres psql -U labos -d labos
  ```

---
*End of Developer & Technical Architecture Manual — DOCS Platform Academic Year 2026-2027*
"""

# Save Markdown to root and docs/
root_md = "DOCS_Developer_Manual.md"
docs_md = os.path.join("docs", "DOCS_Developer_Manual.md")

with open(root_md, "w", encoding="utf-8") as f:
    f.write(dev_manual_content)

with open(docs_md, "w", encoding="utf-8") as f:
    f.write(dev_manual_content)

print(f"Saved Developer Manual Markdown to {root_md} and {docs_md}")

# Generate DOCX
root_docx = "DOCS_Developer_Manual.docx"
docs_docx = os.path.join("docs", "DOCS_Developer_Manual.docx")

# Always save docs_docx first
parse_markdown_to_docx(root_md, docs_docx)
print(f"Successfully generated DOCX manual: {docs_docx}")

try:
    parse_markdown_to_docx(root_md, root_docx)
    print(f"Successfully generated DOCX manual: {root_docx}")
except PermissionError:
    alt_docx = "DOCS_Developer_Manual_Updated.docx"
    parse_markdown_to_docx(root_md, alt_docx)
    print(f"Notice: {root_docx} is currently open in an external application (e.g. Word). Saved updated copy to {alt_docx} and {docs_docx}")
