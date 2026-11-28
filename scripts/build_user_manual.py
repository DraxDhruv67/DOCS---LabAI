# -*- coding: utf-8 -*-
"""
DOCS (Digital Online Coding System) - User Manual Generator
Generates:
1. DOCS_User_Manual.md (Root and docs/)
2. DOCS_User_Manual.docx (Root and docs/)
3. Brain Artifact
"""

import os
import sys

# Ensure research_eval is on sys.path to reuse parse_markdown_to_docx
sys.path.append(os.path.abspath('research_eval'))
from generate_research_docx import parse_markdown_to_docx

user_manual_content = """# Digital Online Coding System (DOCS) - User Manual

**Document Classification:** Official Platform Operating Manual  
**Project Platform:** DOCS (Digital Online Coding System / LabOS)  
**Academic Year:** 2026 – 2027  
**Platform Version:** v2.4.0 (Production Stable)  
**Project Guide:** Dr. G. V. Patil  
**Target Audience:** Students, Faculty Instructors, System Administrators  

---

## Table of Contents
1. [Executive Overview & System Fundamentals](#1-executive-overview--system-fundamentals)
2. [Authentication, Access Control & User Roles](#2-authentication-access-control--user-roles)
3. [Student User Guide](#3-student-user-guide)
   - 3.1 [Dashboard Navigation & Enrolled Courses](#31-dashboard-navigation--enrolled-courses)
   - 3.2 [Attending Live Practical Lab Sessions](#32-attending-live-practical-lab-sessions)
   - 3.3 [The Integrated Coding Workspace (IDE)](#33-the-integrated-coding-workspace-ide)
   - 3.4 [Safe Code Execution & Visible Test Cases](#34-safe-code-execution--visible-test-cases)
   - 3.5 [Final Submission, Hidden Test Cases & Automatic Grading](#35-final-submission-hidden-test-cases--automatic-grading)
   - 3.6 [Academic AI Assistant (DOCS AI Hints)](#36-academic-ai-assistant-docs-ai-hints)
   - 3.7 [Anti-Malpractice & Tab-Switch Protection](#37-anti-malpractice--tab-switch-protection)
   - 3.8 [Course Assignments & Resource Library](#38-course-assignments--resource-library)
   - 3.9 [Lab Attendance & Academic Records](#39-lab-attendance--academic-records)
4. [Faculty User Guide](#4-faculty-user-guide)
   - 4.1 [Faculty Dashboard & Allocated Subjects](#41-faculty-dashboard--allocated-subjects)
   - 4.2 [Experiment & Question Authoring](#42-experiment--question-authoring)
   - 4.3 [Scheduling & Conducting Lab Sessions](#43-scheduling--conducting-lab-sessions)
   - 4.4 [Live Proctoring & Workspace Monitoring](#44-live-proctoring--workspace-monitoring)
   - 4.5 [Plagiarism & AI-Generated Code Audit Suite](#45-plagiarism--ai-generated-code-audit-suite)
   - 4.6 [Evaluation, Rubric Scoring & Manual Overrides](#46-evaluation-rubric-scoring--manual-overrides)
   - 4.7 [Assignment & Resource Management](#47-assignment--resource-management)
5. [Administrator User Guide](#5-administrator-user-guide)
   - 5.1 [Administrator Dashboard Overview](#51-administrator-dashboard-overview)
   - 5.2 [Academic Hierarchy Configuration](#52-academic-hierarchy-configuration)
   - 5.3 [Course Catalog & Rubrics Management](#53-course-catalog--rubrics-management)
   - 5.4 [User Directory & Roster Management](#54-user-directory--roster-management)
   - 5.5 [Faculty Allocations & Workload Mapping](#55-faculty-allocations--workload-mapping)
   - 5.6 [Institutional Timetable Scheduling](#56-institutional-timetable-scheduling)
   - 5.7 [Attendance Tracking & Platform Analytics](#57-attendance-tracking--platform-analytics)
6. [Troubleshooting & Frequently Asked Questions (FAQs)](#6-troubleshooting--frequently-asked-questions-faqs)

---

## 1. Executive Overview & System Fundamentals

### 1.1 Purpose of DOCS
The **Digital Online Coding System (DOCS)** is a comprehensive, cloud-native Learning Management System (LMS) and Virtual Programming Environment engineered specifically for undergraduate computer science and engineering practical sessions. 

Traditional academic laboratory management suffers from significant operational friction: manual verification of student code on workstation monitors, delayed feedback on assignments, inconsistent rubric evaluation, and vulnerability to academic dishonesty. DOCS eliminates these bottlenecks by integrating:
- **Zero-Install Web Coding:** A fully featured Monaco-based editor supporting C, C++, Java, Python, and JavaScript directly inside modern web browsers.
- **Docker-Isolated Execution Engine:** Safe, multi-tenant code compilation and execution isolated within containerized sandboxes with strict CPU, memory, and network boundaries.
- **Dual-Tier Test Suite:** Public formative test cases paired with concealed boundary test cases to prevent hardcoded solutions.
- **Socratic AI Guidance:** An intelligent pedagogical assistant powered by Google Gemini 2.5 Flash, calibrated to explain syntax errors and conceptual algorithms without leaking complete code solutions.
- **Proactive Academic Integrity:** Built-in tab-switch blur detection, live session locking, token-based Jaccard plagiarism analysis, and heuristic AI-code detection.
- **Institutional Governance:** Comprehensive administrative hierarchy spanning Academic Sessions, Departments, Semesters, Divisions, Batches, and custom Evaluation Rubrics.

### 1.2 System & Browser Requirements
DOCS runs entirely in modern web standards without requiring client-side compiler installations or browser extensions.

| Component | Minimum Specification | Recommended Specification |
| :--- | :--- | :--- |
| **Supported Browsers** | Google Chrome 95+, Edge 95+, Firefox 90+, Safari 15+ | Latest Google Chrome or Microsoft Edge |
| **Display Resolution** | 1280 x 720 (HD) | 1920 x 1080 (Full HD) for multi-pane IDE |
| **Internet / LAN Speed**| 512 Kbps dedicated bandwidth | 2 Mbps+ low-latency connection |
| **Operating System** | Windows 10/11, macOS 11+, Ubuntu 20.04+, ChromeOS | Any modern desktop operating system |
| **Client Peripherals** | Keyboard and mouse / trackpad | Standard desktop workstation keyboard |

---

## 2. Authentication, Access Control & User Roles

### 2.1 Role-Based Access Control (RBAC) Architecture
DOCS enforces strict role boundaries across three user classes:

| Role Identifier | Description & Primary Capabilities |
| :--- | :--- |
| **STUDENT** | Accesses allocated practical sessions, writes and runs code, submits attempts, consults Socratic AI hints, reviews grades, submits assignments, and tracks attendance. |
| **FACULTY** | Authors experiments, questions, and test cases; schedules and supervises live lab sessions; unlocks malpractice locks; audits plagiarism; grades submissions; publishes marks. |
| **ADMIN** | Configures institutional structure (departments, years, semesters, batches); provisions user accounts; maps faculty allocations; creates rubrics; monitors system analytics. |

### 2.2 Logging Into DOCS
1. Open your web browser and navigate to the application URL: `http://<server-ip>:3000/login` (or the institution's public domain).
2. Enter your registered institutional email address (e.g., `student@docs.edu` or `faculty@docs.edu`).
3. Enter your account password.
4. Click **Sign In**.
5. The system automatically validates your credentials and redirects you to your role-specific dashboard:
   - Students are redirected to `/student/dashboard`.
   - Faculty members are redirected to `/faculty/dashboard`.
   - Administrators are redirected to `/admin/dashboard`.

### 2.3 Session Security & Logging Out
- **Session Tokens:** DOCS uses secure, HTTP-only session cookies. If you remain inactive for extended periods, your session will expire automatically.
- **Logging Out:** Click the user avatar or **Logout** button located in the sidebar or top navigation bar. This invalidates your session cookie on the server and redirects you safely to `/login`.

---

## 3. Student User Guide

### 3.1 Dashboard Navigation & Enrolled Courses
Upon logging in, the Student Dashboard displays a clean navigation sidebar with the following tabs:
- **Practical Lab Sessions:** Active and scheduled laboratory sessions for your allocated batch.
- **My Lab Attendance:** Personal attendance records, attended sessions, and institutional threshold status.
- **Course Experiments:** Syllabus experiments, problem statements, and downloadable lab manuals.
- **Timetable Schedule:** Weekly and monthly view of scheduled laboratory slots and room locations.
- **Course Assignments:** Homework assignments, submission deadlines, late penalty rates, and scores.
- **Academic AI Assistant:** Dedicated AI conversational workbench for conceptual computer science help.
- **Student Profile:** Personal details, Roll Number, assigned Division, and Batch.

### 3.2 Attending Live Practical Lab Sessions
1. Navigate to the **Practical Lab Sessions** tab.
2. Select your course from the **Enrolled Subjects** dropdown.
3. Review the session cards under **Active & Upcoming Sessions**:
   - **Active (Green):** The lab session is currently open for submissions.
   - **Scheduled (Yellow):** The session is scheduled for a future date/time.
   - **Completed (Gray):** The session has concluded; submission is closed.
4. Click **Enter Lab Session** on an active session card.
5. **Automated Attendance:** The moment you enter an active session, DOCS automatically records your attendance timestamp via the `/api/student/sessions/entry` endpoint.

### 3.3 The Integrated Coding Workspace (IDE)
The live workspace is split into three functional panes designed for maximum productivity:
1. **Left Pane (Problem Specification):**
   - Displays Experiment Number, Title, Difficulty tag (Easy, Medium, Hard), and Marks weightage.
   - Detailed problem description, input format, output format, and constraints.
   - Download link for the official PDF Lab Manual (if uploaded by faculty).
2. **Center Pane (Monaco Code Editor):**
   - **Language Selector:** Switch between `C`, `C++`, `Java`, `Python`, and `JavaScript`.
   - **Boilerplate Generator:** Selecting a language populates the editor with standard I/O template code.
   - **Editor Features:** Syntax highlighting, line numbers, bracket colorization, auto-indentation, and code folding.
   - **Keyboard Shortcuts:**
     - `Ctrl + Enter` (or `Cmd + Enter`): Execute test cases.
     - `Ctrl + F` / `Ctrl + H`: Find and Replace.
     - `Tab` / `Shift + Tab`: Indent and outdent code blocks.
3. **Right / Bottom Pane (Interactive Console & Results):**
   - **Custom Input Tab:** Allows entering arbitrary test data into `stdin` to observe raw program output.
   - **Test Results Tab:** Displays individual test case pass/fail verdicts, execution time, and memory usage.
   - **AI Suggestions Tab:** Displays real-time educational guidance and diagnostic tips.

### 3.4 Safe Code Execution & Visible Test Cases
Before submitting your code for final evaluation, always verify it using the visible test cases:
1. Write or paste your solution into the code editor.
2. Click **Run Test Cases** (or press `Ctrl + Enter`).
3. Your code is sent to the backend execution queue and run inside an isolated Docker sandbox.
4. Inspect the **Test Results**:
   - **Passed (Green Checkmark):** Your program's output matches the expected output character-for-character (ignoring trailing whitespace).
   - **Failed (Red Cross):** Displays your **Input**, **Expected Output**, and **Actual Output** side-by-side so you can identify logic errors.
   - **Compilation Error (Orange Alert):** Displays the exact compiler message, including line and column numbers.
   - **Runtime Error / Timeout (Red Alert):** Triggered if your code crashes (e.g., divide by zero, segmentation fault) or enters an infinite loop exceeding the 5-second execution limit.

### 3.5 Final Submission, Hidden Test Cases & Automatic Grading
1. Once your code passes all visible test cases, click **Submit Final Attempt**.
2. **Evaluation Protocol:**
   - The execution engine compiles your code once and executes it against **all** test cases (both public and hidden).
   - Hidden test cases test complex boundary conditions, maximum scale inputs, and edge cases.
   - To preserve academic integrity, the server redacts the input and expected output of hidden test cases while reporting whether you passed or failed each case.
3. **Score Calculation:**
   $$\text{Score} = \left(\frac{\text{Passed Test Cases}}{\text{Total Test Cases}}\right) \times \text{Question Max Marks}$$
4. **Attempt History:** You can submit multiple attempts. DOCS records each attempt's timestamp, code snapshot, status, execution metrics, and score in the database.

### 3.6 Academic AI Assistant (DOCS AI Hints)
Stuck on a tricky syntax bug or algorithmic complexity issue? DOCS includes an integrated Socratic AI assistant:
1. In the coding workspace, click **Ask AI Assistant** or open the **Academic AI Assistant** tab.
2. Enter your specific query (e.g., *"Why am I getting a segmentation fault in my linked list traversal?"* or *"How can I optimize this $O(N^2)$ loop to $O(N \log N)$?"*).
3. **Pedagogical Guardrails:** DOCS AI acts as a patient lab tutor. It will analyze your current code context and explain the underlying principles, suggest edge cases to inspect, or point out uninitialized variables. It is strictly programmed **not** to generate ready-made code solutions, ensuring authentic student learning.
4. **Offline Fallback:** If internet connectivity to external AI APIs is disrupted, DOCS automatically provides structured rule-based hints for common syntax and algorithmic errors.

### 3.7 Anti-Malpractice & Tab-Switch Protection
To maintain academic honesty during practical exams and graded lab sessions, DOCS incorporates an automated proctoring monitor:
1. **Focus Monitoring:** The platform tracks window blur and browser tab visibility events while a lab session is active.
2. **Violation Warning:** If you navigate away from the DOCS lab tab (e.g., switching to another window, opening a search engine, or launching unauthorized applications), a warning modal appears:
   > *"Warning: Tab-switch detected! Please keep your focus on the coding workspace. Continued departures will lock your session."*
3. **Session Lockout:** If you accumulate **3 tab-switch violations**, your workspace will immediately lock. Your code is saved, but editing and submission are disabled.
4. **Unlocking Procedure:** You must notify your laboratory instructor. Only the supervising faculty member can verify your workstation and unlock your session from the faculty proctoring console.

### 3.8 Course Assignments & Resource Library
- **Submitting Assignments:**
  1. Navigate to the **Course Assignments** tab.
  2. Select your course to view assigned homework, projects, and deadlines.
  3. Review the **Late Penalty Policy** (e.g., 1 mark deducted per day past the deadline).
  4. Upload your file (PDF, ZIP, or code file as specified by your instructor) or paste your solution text.
  5. Click **Submit Assignment**.
- **Downloading Course Resources:**
  1. Navigate to the **Course Experiments** tab.
  2. Click **Download Lab Manual** or reference notes next to each experiment to review theoretical background and sample algorithms offline.

### 3.9 Lab Attendance & Academic Records
- Navigate to the **My Lab Attendance** tab.
- Review your cumulative attendance percentage for each enrolled laboratory subject.
- **Institutional Compliance:** DOCS maintains an institutional 75% attendance policy. If your attendance falls below 75%, your attendance indicator will turn amber/red, alerting you to meet with your course faculty.

---

## 4. Faculty User Guide

### 4.1 Faculty Dashboard & Allocated Subjects
Upon logging in, faculty members access the Faculty Dashboard featuring:
- **Allocated Courses:** Subjects assigned to you by the department administrator.
- **Batch Allocations:** Specific laboratory divisions and batches under your supervision (e.g., CSE-DS Div A, Batch A1).
- **Navigation Tabs:** Overview, Course Experiments, Practical Lab Sessions, Student Attendance, Course Assignments, Timetable Schedule, Plagiarism & AI Audit, and Faculty Profile.

### 4.2 Experiment & Question Authoring
1. Navigate to the **Course Experiments** tab.
2. Select the target Subject from the dropdown.
3. Click **Add New Experiment**:
   - Enter **Experiment Number** (e.g., `1`), **Title** (e.g., *"Implementation of Binary Search Trees"*), and **Detailed Description**.
   - Optionally attach a PDF file as the official **Lab Manual**.
   - Click **Save Experiment**.
4. **Adding Practical Questions:**
   - Under the created experiment, click **Add Practical Question**.
   - Enter **Question Title**, **Problem Statement**, and select **Difficulty** (`EASY`, `MEDIUM`, or `HARD`).
   - Select **Allowed Languages** (e.g., C, C++, Java, Python).
   - Enter standard **Marks** (default is 10.0).
5. **Configuring Test Cases:**
   - Click **Manage Test Cases** under the question.
   - Click **Add Test Case**.
   - Enter **Standard Input** (e.g., `5\n10 20 30 40 50\n30`).
   - Enter **Expected Output** (e.g., `Found at index 2`).
   - **Public vs. Hidden Toggle:**
     - Check **Visible (Public)** for introductory test cases that students can see and debug against.
     - Leave **Hidden** checked for comprehensive boundary and stress test cases used for final grading.
   - Click **Save Test Case**.

### 4.3 Scheduling & Conducting Lab Sessions
1. Navigate to the **Practical Lab Sessions** tab.
2. Click **Schedule New Session**:
   - Choose **Subject**, **Experiment**, and target **Batch**.
   - Set **Start Date & Time** and **End Date & Time**.
   - Click **Schedule Session**.
3. **Session Lifecycle Management:**
   - When lab hours commence, change the session status from `SCHEDULED` to `ACTIVE`. Students can now enter and submit code.
   - When the lab duration concludes, change status to `COMPLETED` to close submissions.

### 4.4 Live Proctoring & Workspace Monitoring
While a lab session is `ACTIVE`, faculty members can supervise student workstations in real time:
1. Open the active session card and click **Live Proctoring Monitor**.
2. The real-time roster displays:
   - **Student Name & Roll Number.**
   - **Entry Timestamp & Heartbeat Status** (active within the last 15 seconds).
   - **Attempt Count & Latest Score.**
   - **Tab-Switch Violation Counter.**
3. **Remote Unlock:** If a student's session becomes locked due to 3 tab-switches, a red alert indicator appears next to their name. Faculty can investigate the student's workstation, click **Unlock Student**, and restore their editing access instantly.

### 4.5 Plagiarism & AI-Generated Code Audit Suite
DOCS features an integrated source-code similarity and AI-generated code detection suite that runs directly on your server:
1. Navigate to the **Plagiarism & AI Audit** tab.
2. Select the completed practical session and click **Run Plagiarism & AI Audit**.
3. **Structural Token Similarity (Jaccard Index):**
   - The engine strips comments, whitespace, and variable names, transforming code into structural 4-gram tokens.
   - DOCS calculates a pairwise similarity matrix across all student submissions in the batch.
   - Any pair exceeding **60% similarity** is flagged in amber; pairs exceeding **80%** are flagged in red.
4. **Side-by-Side Code Diff:** Click on any flagged student pair to open an interactive side-by-side comparison view highlighting matching token clusters.
5. **Heuristic AI-Code Detection:**
   - Evaluates submissions against 5 heuristic dimensions: Big-O docstrings, textbook code structure comments, abnormally high comment ratios (>35%), standard LLM variable naming conventions, and defensive guard clauses.
   - Reports an **AI Likelihood Score** (0–100%) and categorizes submissions as `LOW`, `MODERATE`, or `HIGH` AI probability.

### 4.6 Evaluation, Rubric Scoring & Manual Overrides
1. Navigate to the **Student Submissions** section of the completed session.
2. Review automated test-case scores.
3. **Applying Rubric Scores:**
   - If an evaluation rubric is attached to the course, grade specific criteria:
     - *Program Structure & Logic* (e.g., 5 marks)
     - *Correct Output & Edge Cases* (e.g., 3 marks)
     - *Viva Voce & Conceptual Understanding* (e.g., 2 marks)
4. Add qualitative comments and instructor feedback.
5. Click **Publish Marks** to make finalized grades visible on student dashboards.

### 4.7 Assignment & Resource Management
- **Creating Assignments:** Navigate to **Course Assignments**, set title, problem statement, deadline, max marks, and late submission penalty deduction rate.
- **Evaluating Assignments:** Review uploaded student documents or code files, download submissions, enter marks and feedback, and return grades.
- **Uploading Resources:** In **Course Experiments**, upload syllabus lecture slides, PDF manuals, or reference cheat sheets for student access.

---

## 5. Administrator User Guide

### 5.1 Administrator Dashboard Overview
The Administrator Portal provides complete control over institutional setup, academic hierarchy, user provisioning, course catalogs, evaluation rubrics, and platform performance telemetry.

### 5.2 Academic Hierarchy Configuration
To ensure clean data segregation, configure your institutional structure in the **Academic Structure** tab following this top-down sequence:
1. **Academic Session:** Create the active academic calendar (e.g., `2026-2027`), and set `isCurrent = True`.
2. **Department:** Define academic departments with unique codes (e.g., Code: `CSE-DS`, Name: *Computer Science & Engineering - Data Science*).
3. **Study Year:** Add academic years under each department (e.g., `FY`, `SY`, `TY`, `Final Year`).
4. **Semester:** Add semester intervals under each study year (e.g., `Semester 3` and `Semester 4` under `SY`).
5. **Division:** Create class divisions (e.g., `Division A`, `Division B`).
6. **Batch:** Create laboratory batches under each division (e.g., `Batch A1`, `Batch A2`, `Batch A3`).

### 5.3 Course Catalog & Rubrics Management
1. Navigate to the **Course Catalog** tab.
2. Click **Create Subject**:
   - Enter **Subject Code** (e.g., `CS301`), **Subject Name** (e.g., *Data Structures Laboratory*).
   - Link the subject to its Department, Study Year, and Semester.
3. **Creating Evaluation Rubrics:**
   - Navigate to the **Evaluation Rubrics** tab.
   - Click **Create Rubric**.
   - Specify criteria breakdown in JSON format (e.g., `[{"category": "Program Logic", "marks": 5}, {"category": "Test Case Pass", "marks": 3}, {"category": "Viva", "marks": 2}]`).
   - Link the rubric to the corresponding practical subjects.

### 5.4 User Directory & Roster Management
1. Navigate to the **User Directory** tab.
2. **Adding an Individual User:**
   - Click **Add User**.
   - Enter Name, institutional Email, initial Password, and Role (`ADMIN`, `FACULTY`, or `STUDENT`).
   - For students, assign **Roll Number**, **Department**, and **Batch**.
   - For faculty, assign **Employee ID** and **Department**.
3. **Bulk CSV / Excel Import:**
   - Click **Import Users**.
   - Download the standardized CSV template: `name,email,password,role,rollNo,departmentCode,divisionName,batchName`.
   - Upload the completed CSV file to provision an entire class cohort in seconds.
4. **Password Resets:** Administrators can reset user passwords directly from the user table action menu.

### 5.5 Faculty Allocations & Workload Mapping
1. Navigate to the **Faculty Allocations** tab.
2. Click **Assign Faculty to Batch**:
   - Select the **Subject** (e.g., *Operating Systems Lab*).
   - Select the target **Batch** (e.g., *CSE-DS Div B Batch B2*).
   - Select the assigned **Faculty Member**.
3. This grants the faculty member full operational privileges to conduct sessions, grade practicals, and monitor attendance for that specific student group.

### 5.6 Institutional Timetable Scheduling
1. Navigate to the **Timetable Slots** tab.
2. Click **Add Timetable Slot**:
   - Select Academic Session, Department, Semester, Division, and Batch.
   - Choose Subject, Faculty Instructor, Day of Week (e.g., `MONDAY`), Start Time (`09:00`), End Time (`11:00`), and Room/Lab Number (`Lab 304`).
3. The scheduled slot automatically appears on the respective student and faculty interactive timetable calendars.

### 5.7 Attendance Tracking & Platform Analytics
- **Institutional Attendance:** View cross-departmental attendance percentages, filter by batch or division, and export official attendance reports for academic audits.
- **System Analytics:**
  - Total registered users (Students, Faculty, Admins).
  - Cumulative code execution count, pass/fail distributions, and compilation error rates.
  - Programming language popularity breakdown.
  - Live Docker execution queue health and active container concurrency telemetry.

---

## 6. Troubleshooting & Frequently Asked Questions (FAQs)

### 6.1 Student FAQs
- **Q: Why does my code produce the right output locally but fail on DOCS?**  
  *A:* Common causes include trailing whitespace, case sensitivity, or extra prompt text (e.g., writing `input("Enter number: ")` in Python instead of `input()`). DOCS automated judges match exact standard output strings.
- **Q: What does "Time Limit Exceeded (5000ms)" mean?**  
  *A:* Your program entered an infinite loop or exceeded the 5-second CPU limit. Check your loop exit conditions, `while` terminating variables, and recursive base cases.
- **Q: My workspace says "Session Locked by Proctor". What should I do?**  
  *A:* You accumulated 3 tab-switch departures from the DOCS window. Inform your lab instructor; they will verify your workstation and unlock your session from their dashboard.

### 6.2 Faculty FAQs
- **Q: Can students see the inputs or outputs of hidden test cases?**  
  *A:* No. DOCS sanitizes all hidden test case payloads server-side before returning JSON responses to the browser. Students only see whether the hidden test case passed or failed.
- **Q: How does the plagiarism engine handle renamed variables?**  
  *A:* The structural tokenizer replaces all identifiers with generic `VAR` tokens and keywords with `TOK_KEY`. Renaming variables or modifying comments has zero impact on the detected similarity score.

### 6.3 Administrator FAQs
- **Q: What happens if 50 students submit code at the exact same second?**  
  *A:* The backend `ExecutionQueueManager` automatically queues the jobs, caps concurrent Docker container launches between 2 and 8 (based on CPU core availability), and drains the queue systematically without freezing the server.
- **Q: How can I back up the DOCS database?**  
  *A:* DOCS stores all relational data in PostgreSQL. Run `docker exec -t labos-postgres pg_dumpall -c -U labos > backup.sql` or use the automated backup utility script in `scripts/backup.sh`.

---
*End of User Manual — DOCS Platform Academic Year 2026-2027*
"""

# Save Markdown to root and docs/
root_md = "DOCS_User_Manual.md"
docs_md = os.path.join("docs", "DOCS_User_Manual.md")

with open(root_md, "w", encoding="utf-8") as f:
    f.write(user_manual_content)

with open(docs_md, "w", encoding="utf-8") as f:
    f.write(user_manual_content)

print(f"Saved User Manual Markdown to {root_md} and {docs_md}")

# Generate DOCX
root_docx = "DOCS_User_Manual.docx"
docs_docx = os.path.join("docs", "DOCS_User_Manual.docx")

parse_markdown_to_docx(root_md, root_docx)
parse_markdown_to_docx(root_md, docs_docx)

print(f"Successfully generated DOCX manuals: {root_docx} and {docs_docx}")
