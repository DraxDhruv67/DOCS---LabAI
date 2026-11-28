# DOCS (Digital Online Coding System)
### *An AI-Powered Virtual Programming Environment & Academic Laboratory Management System*

[![Next.js](https://img.shields.io/badge/Next.js-15.1.7-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0.0-blue?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7.2-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4.16-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-5.22.0-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![Docker](https://img.shields.io/badge/Docker-Engine_20+-2496ED?style=flat-square&logo=docker)](https://www.docker.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15.0+-336791?style=flat-square&logo=postgresql)](https://www.postgresql.org/)

---

## 📌 Executive Summary

**DOCS (Digital Online Coding System)** is a comprehensive, institutional-grade web platform designed to digitize and automate computer science laboratory sessions, practical coding examinations, and assignment evaluations. 

Traditional university programming labs face persistent operational challenges: manual checking of student code, inconsistent evaluation rubrics, lack of secure runtime isolation, vulnerability to plagiarism and unauthorized AI-generated submissions, and fragmented attendance tracking. DOCS addresses these bottlenecks by combining a **containerized multi-language code execution engine**, **dual visible/hidden test case evaluation**, **automated academic integrity analysis**, and an **interactive AI academic tutor** into a unified, role-based platform.

---

## 🚀 Key Features by User Role

### 👨‍🎓 Student Workspace
- **Fullscreen Monaco IDE:** Industrial-grade code editing interface featuring syntax highlighting, bracket matching, autocomplete, and multi-language support (C, C++, Java, Python, R, and SQL).
- **Automated Test Case Engine:** Instant feedback on visible sample test cases with input, expected output, and actual runtime output comparison. Hidden evaluation test cases objectively score logic and edge cases.
- **DOCS AI Academic Tutor:** Built-in AI assistant powered by Google Gemini that offers Socratic hints, conceptual explanations, and algorithmic guidance formatted with syntax-highlighted code cards without revealing full solutions. Includes an automatic heuristic fallback for offline lab environments.
- **Academic Progress & Timetable:** Real-time visibility into assigned course experiments, scheduled lab sessions, deadlines, grades, and attendance metrics.

### 👩‍🏫 Faculty Portal
- **Experiment & Curriculum Authoring:** Create structured practical assignments with progressive difficulty levels (Easy, Medium, Hard), language restrictions, and custom rubrics.
- **Comprehensive Test Case Builder:** Configure visible sample cases and weighted hidden evaluation test cases with custom execution timeouts and memory limits.
- **Live Practical Sessions:** Schedule and launch interactive 2-hour lab sessions scoped by academic batch, track real-time student check-ins, and inspect live progress.
- **Dual Academic Integrity Suite:**
  - **Plagiarism Engine:** Token-frequency and structural similarity matrix comparisons across batch submissions.
  - **AI Code Detector:** Heuristic structural analysis combined with LLM-based code origin probability scoring.
- **Anti-Cheat Enforcement:** Active tab-switch detection monitoring student browser focus, recording audit logs, and triggering automated exam lockouts upon repeated violations.

### 🏛️ Administrator Hub
- **Academic Hierarchy Management:** Department, academic year, division, semester, and batch mapping.
- **Bulk User Directory:** Fast onboarding of students and faculty via bulk Excel (`.xlsx`) and CSV imports.
- **Dynamic Timetable Matrix:** Conflict-free weekly laboratory scheduling across departments, laboratories, and faculty members.
- **System Telemetry & Queue Analytics:** Live monitoring of concurrent container execution queues, execution latencies, and database health.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Client["Frontend Client (Next.js 15 + React 19)"]
        UI["Student / Faculty / Admin UI"]
        Monaco["Monaco Code Editor"]
        AntiCheat["Tab-Switch Anti-Cheat Monitor"]
    end

    subgraph Server["DOCS Backend Server"]
        NextAPI["Next.js API Routes / RBAC Auth"]
        ExecQueue["Execution Queue & Concurrency Manager"]
        Integrity["Plagiarism & AI Code Detection Engine"]
        AITutor["AI Academic Tutor (Gemini API + Fallback)"]
    end

    subgraph Execution["Sandbox Execution Layer"]
        DockerMgr["Docker Container Runner"]
        C_CPP["C / C++ (GCC 13)"]
        JavaBox["Java (Temurin JDK 17)"]
        PyBox["Python (Python 3.11)"]
        R_SQL["Rscript & PostgreSQL Sandbox"]
    end

    subgraph Storage["Persistence Layer"]
        Prisma["Prisma ORM"]
        DB[(PostgreSQL / SQLite)]
    end

    UI --> NextAPI
    Monaco --> ExecQueue
    AntiCheat --> NextAPI
    NextAPI --> Prisma --> DB
    ExecQueue --> DockerMgr
    DockerMgr --> C_CPP
    DockerMgr --> JavaBox
    DockerMgr --> PyBox
    DockerMgr --> R_SQL
    NextAPI --> Integrity
    NextAPI --> AITutor
```

---

## 💻 Supported Programming Environments

| Language | Runtime / Compiler | Version | Sandbox Isolation |
| :--- | :--- | :--- | :--- |
| **C** | GCC / Clang | C17 / C23 | Docker container (`--network none`, 256MB RAM limit) |
| **C++** | G++ / Clang++ | C++20 / C++23 | Docker container (`--network none`, 256MB RAM limit) |
| **Java** | Eclipse Temurin OpenJDK | Java 17 LTS | Docker container (`--network none`, 512MB RAM limit) |
| **Python** | CPython | 3.11 / 3.12 | Docker container (`--network none`, 256MB RAM limit) |
| **R** | Rscript | 4.3+ | Host / Container execution environment |
| **SQL** | PostgreSQL Dialect | 15.x | Relational sandbox database |

---

## 🛠️ Technology Stack

- **Frontend:** Next.js 15.1 (App Router), React 19, Tailwind CSS, Lucide React, Monaco Editor (`@monaco-editor/react`), Recharts.
- **Backend:** Next.js Server Components, API Route Handlers, JWT-based Role-Based Access Control (RBAC).
- **Database & ORM:** Prisma ORM with native dual support for **PostgreSQL** (production) and **SQLite** (lightweight local development).
- **Execution Sandbox:** Docker Engine with ephemeral worker execution, strict CPU throttling, 5-second hard timeouts, and complete network isolation (`--network none`).
- **AI Engine:** Google Gemini API (`@google/genai`) with automated model fallback (`gemini-3.5-flash-lite`, `gemini-3.5-flash`, `gemini-3.8-flash`) and static heuristic fallback.

---

## ⚡ Quick Start & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.17.0 or higher)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Required for isolated code execution)
- [PostgreSQL](https://www.postgresql.org/) (Optional: SQLite can be used for zero-config local testing)

### 1. Clone the Repository
```bash
git clone https://github.com/DraxDhruv67/DOCS---LabAI.git
cd DOCS---LabAI
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory based on `.env.example`:
```bash
cp .env.example .env
```
Populate the configuration values:
```env
# Database connection (PostgreSQL)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/labos?schema=public"

# Authentication
JWT_SECRET="your-secure-random-jwt-secret"

# Optional: Google Gemini API for AI Academic Assistant
GEMINI_API_KEY="your-google-ai-studio-api-key"

# Application URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

> **Note:** If `GEMINI_API_KEY` is omitted, DOCS automatically activates its offline heuristic academic tutor, ensuring full functionality without external API dependencies.

### 4. Database Setup & Migrations
Synchronize the Prisma schema with your database:
```bash
# Push schema to database
npm run db:push

# Optional: Seed initial admin account and course data
npm run db:seed
```

### 5. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📦 Docker Deployment

For a fully containerized deployment running both the web application and PostgreSQL database:

```bash
# Start all services with Docker Compose
docker-compose up -d

# Verify running containers
docker ps
```

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server at `http://localhost:3000`. |
| `npm run build` | Generates the Prisma client and compiles the production Next.js build. |
| `npm run start` | Launches the compiled Next.js production server. |
| `npm run lint` | Runs ESLint checks across the codebase. |
| `npm run db:push` | Pushes schema changes directly to the active database. |
| `npm run db:use-postgres` | Switches Prisma database configuration to PostgreSQL. |
| `npm run db:use-sqlite` | Switches Prisma database configuration to SQLite. |
| `npm run tunnel` | Launches an automated Cloudflare Tunnel for zero-cost secure public sharing. |

---

## 🔒 Security & Academic Integrity

- **Environment Isolation:** User code is compiled and executed inside ephemeral, non-root Docker containers stripped of network access (`--network none`) to prevent malicious network scanning, unauthorized socket binding, or host filesystem tampering.
- **Resource Constraints:** Strict limits are enforced per execution job (maximum 5 seconds runtime ceiling, 256MB–512MB RAM ceiling, and 1 CPU core allocation).
- **Secret Protection:** Sensitive environment variables (`.env`), credentials, student document uploads, and examination answer keys are strictly excluded from version control via `.gitignore`.
- **Anti-Cheat Monitoring:** The platform tracks browser visibility and window blur events, logging tab switches with real-time faculty telemetry and automated session lockouts.

---

## 👥 Project Information & Authors

- **Institution:** Department of Computer Engineering
- **Academic Year:** 2026 – 2027
- **Project Title:** DOCS: Digital Online Coding System
- **Project Guide:** Dr. G. V. Patil
- **Student Authors:**
  - **Dhruv Dipak Dhamanaskar**
  - **Siddhi**
  - **Chirayu**

---

## 📄 License

This project is developed for educational and academic research purposes under the B.Tech Computer Engineering curriculum. All rights reserved.
