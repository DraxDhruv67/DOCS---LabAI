# DOCS V1 — Digital Online Coding System (`LabOS`)

### *An AI-Powered Virtual Programming Environment & Academic Laboratory Management System*

[![Next.js](https://img.shields.io/badge/Next.js-15.1.7-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0.0-blue?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7.2-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4.16-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-5.22.0-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Sandboxed_Execution-2496ED?style=flat-square&logo=docker)](https://www.docker.com/)

**DOCS V1 (Digital Online Coding System)** is a full-stack web-based Virtual Programming Environment (VPE) and Learning Management System built with Next.js 15, Prisma, PostgreSQL/SQLite, and Docker. It digitizes computer science laboratory practicals, programming examinations, assignment grading, attendance tracking, and academic integrity auditing inside one unified role-based platform.

---

## 📋 Table of Contents

- [Key Features by Role](#-key-features-by-role)
- [Platform Showcase](#-platform-showcase)
- [System Architecture](#-system-architecture)
- [Code Execution Engine & Supported Languages](#-code-execution-engine--supported-languages)
- [Security, Proctoring & Academic Integrity](#-security-proctoring--academic-integrity)
- [Repository Structure](#-repository-structure)
- [Getting Started (Local Development)](#-getting-started-local-development)
- [Docker & Production Deployment](#-docker--production-deployment)
- [Available Scripts](#-available-scripts)
- [Project Credits](#-project-credits)

---

## 🚀 Key Features by Role

### 👨‍🎓 Student Workspace (`/student/dashboard`)
- **Practical Lab Sessions & Fullscreen Monaco IDE:** Interactive coding workspace powered by `@monaco-editor/react` supporting **Python 3, C (GCC), C++ (G++), and Java 17**, complete with language-specific starter templates, run/submit workflows, and attempt history.
- **Automated Test-Case Evaluation:** Instant pass/fail grading against visible sample test cases and hidden evaluation test cases, reporting execution status (`PASSED`, `FAILED`, `COMPILATION_ERROR`, `RUNTIME_ERROR`), runtime latency, and marks.
- **DOCS AI Academic Assistant:** Integrated Google Gemini Socratic tutor (`@google/genai`) that guides students through concepts, complexity, and debugging without giving away complete solutions. Outputs render cleanly with syntax-highlighted code blocks and copy buttons via a custom Markdown renderer, backed by an automatic offline heuristic fallback when no API key is set.
- **Course Experiments & Level Progression:** Browse enrolled subject experiments and solve structured questions (`EASY`, `MEDIUM`, `HARD`).
- **My Lab Attendance & Timetable:** Track live session check-ins, subject-wise attendance summaries, and interactive monthly/weekly lab schedules.
- **Course Assignments:** Submit files or text solutions before deadlines with automated late-submission tracking and penalty calculation.

### 👩‍🏫 Faculty Portal (`/faculty/dashboard`)
- **Course Experiments & Question Bank:** Author experiments, attach lab manuals, create coding problems with starter code and visible/hidden test cases, or bulk-import questions (`/api/faculty/questions/import`).
- **Practical Lab Sessions & Live Monitoring:** Schedule 2-hour batch-scoped sessions, transition sessions between `SCHEDULED`, `ACTIVE`, and `COMPLETED`, monitor real-time student attendance/heartbeats, publish session leaderboards, and inspect/unlock students locked by anti-cheat rules.
- **Plagiarism & AI Audit:**
  - **Pairwise Peer Plagiarism Engine:** Normalizes code by stripping comments and renaming identifiers/keywords, builds 4-gram (`k=4`) token sets, and computes pairwise **Jaccard Similarity** scores across session submissions.
  - **AI Code Detector:** Evaluates submissions using static heuristics (complexity annotations, comment density, canonical LLM naming, defensive guards, indentation uniformity) paired with optional Gemini LLM probability classification (`LOW`, `MODERATE`, `HIGH` risk).
- **Rubric Evaluation & Marks Publishing:** Inspect student code line-by-line, score submissions against institutional rubrics, and publish final marks.
- **Assignments & Attendance Management:** Manage batch assignments, evaluate uploads, and export or audit student attendance.

### 🏛️ Administrator Hub (`/admin/dashboard`)
- **6-Tier Academic Hierarchy:** Full CRUD management for `AcademicSession → Department → StudyYear → Semester → Division → Batch`.
- **User Directory & Bulk Onboarding:** Manage `ADMIN`, `FACULTY`, and `STUDENT` profiles individually or import rosters via Excel (`.xlsx`) / CSV (`/api/admin/import`).
- **Course Catalog, Faculty Allocations & Rubrics:** Configure subjects, custom grading rubrics (`criteriaJson`), and faculty-to-batch assignments.
- **Timetable Slots:** Schedule conflict-free weekly lab slots across rooms, divisions, batches, subjects, and faculty.
- **Overall Attendance & System Analytics:** View department-wise and subject-wise attendance analytics, live/completed session telemetry, and Docker execution queue health (`/api/admin/system/queue`).

---

## 🖼️ Platform Showcase

| Student Workspace | Fullscreen Monaco IDE |
| :---: | :---: |
| ![Student Dashboard](screenshots/Student.png) | ![Code Editor](screenshots/CodeEditor.png) |

| Test Case Results | AI Academic Tutor Feedback |
| :---: | :---: |
| ![Execution Result](screenshots/ResultScreen.png) | ![AI Feedback](screenshots/AIFeedback.png) |

| Faculty Portal | Plagiarism & AI Code Audit |
| :---: | :---: |
| ![Faculty Dashboard](screenshots/Faculty.png) | ![Plagiarism Report](screenshots/PlagiarismReport.png) |

| Admin Hub | System & Attendance Analytics |
| :---: | :---: |
| ![Admin Dashboard](screenshots/Admin.png) | ![System Analytics](screenshots/Analytics.png) |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Client["Frontend (Next.js 15 App Router + React 19)"]
        Login["Role-Based Login (/login)"]
        Dashboards["Admin / Faculty / Student Dashboards"]
        Monaco["Monaco Code Editor + MarkdownRenderer"]
        Proctor["Tab-Switch Visibility Monitor"]
    end

    subgraph Backend["Application Layer (Next.js API Routes + Middleware)"]
        Auth["JWT Cookie Auth & RBAC Middleware"]
        Queue["ExecutionQueueManager (2–8 Parallel Workers)"]
        Plag["4-Gram Jaccard Plagiarism + AI Code Detector"]
        Tutor["Gemini AI Tutor (/api/ai/assistant + Offline Fallback)"]
        Storage["Storage Service (Local / S3-Compatible R2)"]
    end

    subgraph Sandbox["Isolated Code Execution"]
        Docker["Docker Sandbox Runner (--network none, 256MB RAM, 1 CPU)"]
        LocalRun["Standalone Runner (/api/v1/code/run)"]
    end

    subgraph Data["Persistence Layer"]
        Prisma["Prisma ORM (v5.22)"]
        DB[("PostgreSQL 16 / SQLite")]
    end

    Login --> Auth
    Dashboards --> Auth
    Monaco --> Queue
    Proctor --> Auth
    Auth --> Prisma --> DB
    Queue --> Docker
    Dashboards --> LocalRun
    Dashboards --> Plag
    Dashboards --> Tutor
    Dashboards --> Storage
```

---

## 💻 Code Execution Engine & Supported Languages

### 1. Primary Lab Execution Queue (`src/lib/executionEngine.ts` + `src/lib/executionQueue.ts`)
Used by `/api/student/attempts` for practical lab grading and test-case scoring:

| Language | Docker Image | Compile Command | Run Command | Sandbox Limits |
| :--- | :--- | :--- | :--- | :--- |
| **Python 3** | `python:3.10-slim` | — | `python solution.py` | `--network none`, `256m` RAM, `1` CPU, `5s` timeout |
| **C** | `gcc:latest` | `gcc solution.c -o solution` | `./solution` | `--network none`, `256m` RAM, `1` CPU, `5s` timeout (`15s` compile) |
| **C++** | `gcc:latest` | `g++ solution.cpp -o solution` | `./solution` | `--network none`, `256m` RAM, `1` CPU, `5s` timeout (`15s` compile) |
| **Java 17** | `eclipse-temurin:17-jdk-alpine` | `javac Main.java` | `java Main` | `--network none`, `256m` RAM, `1` CPU, `5s` timeout (`15s` compile) |
| **JavaScript** | `node:18-alpine` | — | `node solution.js` | `--network none`, `256m` RAM, `1` CPU, `5s` timeout |

- **Concurrency Control:** `ExecutionQueueManager` scales active container workers dynamically between **2 and 8** based on host CPU cores (`min(max(cpus, 2), 8)`), with a bounded queue cap of 1,000 pending jobs.
- **API Rate Limiting:** Student code submission requests are throttled to **10 requests per minute per user** via `src/lib/rateLimit.ts`.

### 2. Standalone Runner API (`/api/v1/code/run` via `src/lib/execution-engine/runner.ts`)
A lightweight process runner supporting `c`, `cpp`, `java`, `python`, and `r` (`Rscript`) with `5s` execution timeouts and `1MB` stdout caps.

---

## 🔒 Security, Proctoring & Academic Integrity

- **JWT & Role-Based Access Control (RBAC):** `src/middleware.ts` and `getCurrentUser()` (`src/lib/auth.ts`) enforce `ADMIN`, `FACULTY`, and `STUDENT` session boundaries across dashboard pages and API endpoints using HTTP-only `docs_token` cookies.
- **Active Tab-Switch Lockout:** During `ACTIVE` practical sessions, tab switches are tracked via `/api/student/sessions/violation`. Upon reaching **3 tab switches**, the student's `SessionEntry` is locked (`isLocked = true`), an `EXAM_LOCKED` entry is recorded in `AuditLog`, and an alert notification is sent to the session faculty member, who can authorize an unlock via `/api/faculty/sessions/unlock`.
- **AI & Plagiarism Auditing:** Combines token-normalized 4-gram Jaccard similarity (`src/app/api/faculty/plagiarism/route.ts`) with heuristic + Gemini-assisted AI authorship detection (`src/lib/aiDetector.ts` using `gemini-3.5-flash-lite` / `gemini-3.5-flash` / `gemini-3.8-flash` fallback).
- **Protected Uploads & Secret Hygiene:** Uploaded assignments and lab manuals default to local storage (`storage/uploads/`) served via authenticated API routes (`/api/uploads/[filename]`), with optional S3 / Cloudflare R2 support. All `.env*` secrets, keys, and local uploads are excluded via `.gitignore`.

---

## 📂 Repository Structure

```text
├── docs/                  # Architecture diagrams and system audit reports
├── nginx/                 # Nginx reverse-proxy template (labos.conf)
├── prisma/                # Prisma schema (schema.prisma), seed.js, and backup helpers
├── public/                # Static branding assets (logo.jpg)
├── research_eval/         # Automated evaluation benchmarks and verification scripts
├── screenshots/           # UI screenshots across Student, Faculty, and Admin dashboards
├── scripts/               # DB switcher (PostgreSQL/SQLite), import/export, VPS deploy & backup scripts
├── src/
│   ├── app/
│   │   ├── admin/         # Admin dashboard
│   │   ├── faculty/       # Faculty dashboard
│   │   ├── student/       # Student dashboard & coding IDE
│   │   ├── login/         # Unified login portal with demo role presets
│   │   └── api/           # REST endpoints (admin, faculty, student, ai, analytics, attendance, auth, uploads, v1/code)
│   ├── components/        # SidebarLayout, TimetableMonthView, MarkdownRenderer, Navbar
│   ├── lib/               # Auth, Prisma client, Docker executionEngine, executionQueue, aiDetector, rateLimit, storage
│   └── middleware.ts      # Edge route & role protection
├── .env.example           # Environment configuration template
├── docker-compose.yml     # Multi-container PostgreSQL 16 + LabOS app stack
├── Dockerfile             # Multi-stage Next.js standalone image with Docker CLI
├── start-labos.bat        # Windows one-click Docker + PostgreSQL + Dev Server launcher
└── start-tunnel.bat       # Windows Cloudflare Tunnel launcher
```

---

## ⚡ Getting Started (Local Development)

### Prerequisites
- **Node.js** v18.17+ (v20 recommended)
- **Docker Desktop** (Required for isolated student code execution containers and optional local PostgreSQL container)
- **PostgreSQL 16** (or use built-in SQLite switching for zero-config local testing)

### 1. Clone & Install
```bash
git clone https://github.com/DraxDhruv67/DOCS---LabAI.git
cd DOCS---LabAI
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Update `.env` as needed:
```env
# PostgreSQL (recommended)
DATABASE_URL="postgresql://labos:labos_password_2026@localhost:5432/labos?schema=public"

# Or SQLite for local offline development (paired with `npm run db:use-sqlite`):
# DATABASE_URL="file:./dev.db"

JWT_SECRET="replace-with-a-strong-random-secret"

# Optional: Google Gemini API key for live AI Academic Tutor & AI Code Detection
GEMINI_API_KEY=""
```
> **Note:** Leaving `GEMINI_API_KEY` empty does not break the platform — the AI Academic Assistant and AI Code Detector automatically fall back to built-in deterministic heuristics.

### 3. Pre-Pull Sandbox Docker Images (Recommended)
```bash
docker pull python:3.10-slim
docker pull gcc:latest
docker pull eclipse-temurin:17-jdk-alpine
docker pull node:18-alpine
```

### 4. Initialize Database & Seed Demo Data
```bash
# Optional: switch provider if using SQLite locally
# npm run db:use-sqlite

npm run db:push
npm run db:seed
```

### 5. Start the Application
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000). On Windows, you can also run `start-labos.bat` to verify Docker, start the `labos-postgres` container, and boot the dev server automatically.

### Default Seeded Demo Accounts (`prisma/seed.js`)
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@docs.edu` | `admin123` |
| **Faculty** | `faculty@docs.edu` | `faculty123` |
| **Student** | `student@docs.edu` | `student123` |

---

## 📦 Docker & Production Deployment

### Docker Compose (App + PostgreSQL 16)
`docker-compose.yml` provisions `labos-postgres` (`postgres:16-alpine`) and `labos-app` with `/var/run/docker.sock` mounted so the app can spawn ephemeral execution containers:

```bash
docker compose up -d --build
docker compose exec -T labos-app npx prisma db push
docker compose exec -T labos-app npm run db:seed
```

### Automated Linux VPS Deployment
For Ubuntu 20.04 / 22.04 / 24.04 servers, review and run `scripts/deploy.sh` (installs Docker if needed, pre-pulls sandbox images, generates `.env` secrets, builds containers, pushes Prisma schema, and restores `prisma/data-backup.json` or seeds defaults). An Nginx reverse proxy template is available in `nginx/labos.conf`.

---

## 📜 Available Scripts

| Script | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server on port `3000`. |
| `npm run build` | Runs `prisma generate` and builds the Next.js standalone production bundle. |
| `npm run start` | Launches the production Next.js server. |
| `npm run lint` | Runs ESLint validation across the project. |
| `npm run db:push` | Pushes `prisma/schema.prisma` changes to the configured database. |
| `npm run db:seed` | Seeds default academic session, department, rubric, users, and sample experiment (`prisma/seed.js`). |
| `npm run db:export` | Exports database contents via `scripts/export-data.js`. |
| `npm run db:import` | Imports database backup via `scripts/import-data.js`. |
| `npm run db:use-postgres` | Switches `prisma/schema.prisma` datasource provider to `postgresql`. |
| `npm run db:use-sqlite` | Switches `prisma/schema.prisma` datasource provider to `sqlite`. |
| `npm run tunnel` | Exposes `http://localhost:3000` publicly using local `cloudflared.exe` (`HTTP/2`, IPv4). |

---

## 👥 Project Credits

- **Project:** DOCS (Digital Online Coding System) — B.Tech Final-Year Project (AY 2026–2027)
- **Repository:** [DraxDhruv67/DOCS---LabAI](https://github.com/DraxDhruv67/DOCS---LabAI)
- **Project Guide:** Dr. G. V. Patil
- **Contributors:** Dhruv Dipak Dhamanaskar and team

---

## 📄 License

Developed for academic and educational research purposes. All rights reserved.
