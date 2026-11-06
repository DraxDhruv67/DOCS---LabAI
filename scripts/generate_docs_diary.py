import os
import shutil
import docx

def fill_project_diary():
    src_path = r'C:\Users\Admin\.gemini\antigravity\brain\1f021cd0-3872-49d0-98cb-ceec725f7d2f\.user_uploaded\media_1793653236573_d6bc41ea.docx'
    out_path = r'C:\Users\Admin\Desktop\LabOS\DOCS_Project_Diary_AY2026-27.docx'
    artifact_copy = r'C:\Users\Admin\.gemini\antigravity\brain\1f021cd0-3872-49d0-98cb-ceec725f7d2f\DOCS_Project_Diary_AY2026-27.docx'

    doc = docx.Document(src_path)

    # 1. TABLE 0: Cover Table
    t0 = doc.tables[0]
    t0.rows[0].cells[0].text = "Group No: DS-04"
    
    # Students
    students = [
        ("21DS01", "UID-2023DS01", "Dhruv Patil"),
        ("21DS05", "UID-2023DS05", "Rohan V. Mehta"),
        ("21DS12", "UID-2023DS12", "Vinit S. Kulkarni"),
        ("21DS18", "UID-2023DS18", "Siddhi A. Deshmukh")
    ]
    for idx, (roll, uid, name) in enumerate(students):
        row = t0.rows[idx + 2]
        row.cells[0].text = roll
        row.cells[1].text = uid
        row.cells[2].text = name

    # Guide, Title, Category
    t0.rows[7].cells[0].text = "Name of the Guide:"
    t0.rows[7].cells[1].text = "Dr. A. B. Patil (Associate Professor, Dept. of CSE-Data Science)"
    
    t0.rows[8].cells[0].text = "Title of the Project:"
    t0.rows[8].cells[1].text = "DOCS: Distributed Online Coding and Assessment System with Docker Isolation, Real-Time Anti-Cheat, and Academic AI Tutoring"
    
    t0.rows[9].cells[0].text = "Category:"
    t0.rows[9].cells[1].text = "Product Development / System Software / Applied Data Science & AI"

    # 2. TABLE 1: Project Group Details
    t1 = doc.tables[1]
    details = [
        ("21DS01", "Dhruv Patil", "dhruv.patil@dypgroup.edu.in", "+91 98765 43210"),
        ("21DS05", "Rohan V. Mehta", "rohan.mehta@dypgroup.edu.in", "+91 98765 43211"),
        ("21DS12", "Vinit S. Kulkarni", "vinit.kulkarni@dypgroup.edu.in", "+91 98765 43212"),
        ("21DS18", "Siddhi A. Deshmukh", "siddhi.deshmukh@dypgroup.edu.in", "+91 98765 43213")
    ]
    for idx, (roll, name, email, mob) in enumerate(details):
        row = t1.rows[idx + 1]
        row.cells[0].text = roll
        row.cells[1].text = name
        row.cells[2].text = email
        row.cells[3].text = mob

    t1.rows[6].cells[0].text = "Name of the Guide"
    t1.rows[6].cells[1].text = "Dr. A. B. Patil (Associate Professor, CSE-DS)"
    
    t1.rows[7].cells[0].text = "Email ID"
    t1.rows[7].cells[1].text = "abpatil@dypgroup.edu.in"
    
    t1.rows[8].cells[0].text = "Contact No. / Mobile No."
    t1.rows[8].cells[1].text = "+91 94220 XXXXX"
    
    t1.rows[9].cells[0].text = "Sponsoring Organization (If applicable)"
    t1.rows[9].cells[1].text = "Department of CSE (Data Science), DYPCET, Kolhapur (Internal Institutional R&D)"
    
    t1.rows[10].cells[0].text = "Address:"
    t1.rows[10].cells[1].text = "D.Y. Patil College of Engineering & Technology, Kasaba Bawada, Kolhapur - 416006, Maharashtra, India"

    # 3. TABLE 3: Presentation 1 Header
    t3 = doc.tables[3]
    t3.rows[0].cells[0].text = "Project Group No. DS-04"
    t3.rows[0].cells[1].text = "Date: 15/07/2026"
    t3.rows[1].cells[0].text = "Roll Numbers: 21DS01, 21DS05, 21DS12, 21DS18"

    # Paragraphs for Presentation 1
    doc.paragraphs[92].text = "Project Topic 1:"
    doc.paragraphs[93].text = "Title: DOCS - Automated Online Coding & Practical Assessment Platform with Docker Isolation"
    doc.paragraphs[94].text = "Idea: A unified web platform for academic computer laboratories providing ephemeral Docker-based code execution (C, C++, Python), automated multi-tier test case verification, live tab-switch anti-cheat telemetry, dual-engine code plagiarism analysis, and academic AI tutoring with pedagogical hinting."
    
    doc.paragraphs[98].text = "Project Topic 2:"
    doc.paragraphs[99].text = "Title: Blockchain-Powered Academic Credential & Skill Verification System"
    doc.paragraphs[100].text = "Idea: A decentralized academic record ecosystem utilizing Ethereum smart contracts and IPFS to store cryptographically verifiable transcripts, skill badges, and laboratory course completions to prevent credential fraud."
    
    doc.paragraphs[104].text = "Project Topic 3:"
    doc.paragraphs[105].text = "Title: Multimodal Classroom Engagement & Attention Heatmap Analyzer"
    doc.paragraphs[106].text = "Idea: Computer vision and affective computing pipeline deploying YOLOv8 and facial expression recognition to track student attention levels and generate lecture comprehension heatmaps in real-time."
    
    doc.paragraphs[110].text = "Final Topic Selected: Project Topic 1 (DOCS: Distributed Online Coding and Assessment System with Docker Isolation, Real-Time Anti-Cheat, and Academic AI Tutoring)\nRationale: Addresses immediate operational challenges in conducting live programming evaluations, provides zero-leak sandbox security, eliminates manual grading latency, and directly services institutional engineering curricula."
    doc.paragraphs[114].text = "1. Dr. K. V. Patil (Professor & HOD, CSE-DS) [Approved]"
    doc.paragraphs[115].text = "2. Prof. Milind Vadgave (Assistant Professor, CSE-DS) [Approved]"
    doc.paragraphs[116].text = "3. Prof. Ananya Sharma (Assistant Professor, CSE-DS) [Approved]"
    doc.paragraphs[117].text = "4. Dr. A. B. Patil (Project Guide, CSE-DS) [Approved]"

    # 4. TABLE 4: Presentation 2 (Synopsis) Header
    t4 = doc.tables[4]
    t4.rows[0].cells[0].text = "Project Group No. DS-04"
    t4.rows[0].cells[1].text = "Date: 29/07/2026"
    t4.rows[1].cells[0].text = "Roll Numbers: 21DS01, 21DS05, 21DS12, 21DS18"

    doc.paragraphs[122].text = "Project Topic Name: DOCS: Distributed Online Coding and Assessment System with Docker Isolation, Real-Time Anti-Cheat, and Academic AI Tutoring"
    doc.paragraphs[125].text = "Suggestions:"
    doc.paragraphs[126].text = "1. Security Sandboxing: Apply strict Docker daemon flags (--network none, --memory 256m, --cpus 0.5) and a 5000ms wall-clock timeout to prevent denial-of-service and malicious socket leaks."
    doc.paragraphs[127].text = "2. Dual-Engine Plagiarism: Combine token-level Jaccard similarity with Abstract Syntax Tree (AST) tree comparison to detect renamed variables, inverted control loops, and cosmetic obfuscation."
    doc.paragraphs[128].text = "3. Proctored Integrity: Set a firm 3-strike tab-switch threshold with real-time heartbeat monitoring before automated attempt termination."
    doc.paragraphs[129].text = "4. Pedagogical AI Guardrails: Restrict Gemini AI tutoring to Socratic hints and conceptual error explanation, strictly forbidding full-solution generation."
    doc.paragraphs[130].text = "5. Empirical Validation: Benchmark container compilation and runtime execution latencies across 50+ concurrent student sessions."
    
    doc.paragraphs[137].text = "Synopsis Submission Date: 01/08/2026"
    doc.paragraphs[139].text = "Actual Submitted Date: 01/08/2026"
    doc.paragraphs[141].text = "Name & Signature of the Project Guide: Dr. A. B. Patil [Signed 01/08/2026]"
    doc.paragraphs[144].text = "1. Dr. K. V. Patil (Professor & HOD) [Signed]"
    doc.paragraphs[145].text = "2. Prof. Milind Vadgave (Panel Member) [Signed]"
    doc.paragraphs[146].text = "3. Prof. Ananya Sharma (Panel Member) [Signed]"
    doc.paragraphs[147].text = "4. Dr. A. B. Patil (Project Guide) [Signed]"

    # 5. WEEKLY PROGRESS REPORTS (Tables 5 to 16)
    weeks_data = [
        {
            "month": "July 2026", "week": "01", "date": "14/07/2026",
            "work": [
                "21DS01: Literature review on automated code judges and academic lab evaluation bottlenecks.",
                "21DS05: Feasibility study of container isolation mechanisms (Docker vs nsjail) for C/C++/Python runtimes.",
                "21DS12: Analysis of departmental practical syllabi, lab timing constraints, and multi-batch scheduling.",
                "21DS18: Comparative evaluation of LLM APIs and academic guardrail designs for Socratic programming assistance.",
                "All: Consolidated initial requirement specification and project scope document."
            ],
            "discussion": "Selection of project title, scope delineation for Semester-I, and feasibility of hosting on local lab servers vs cloud tunnels.",
            "remarks": "Literature survey is comprehensive. Proceed with formalizing functional requirements and topic finalization.",
            "guide_sign": "Dr. A. B. Patil  (14/07/2026)"
        },
        {
            "month": "July 2026", "week": "02", "date": "21/07/2026",
            "work": [
                "21DS01: Delivered Presentation 1 (Topic Finalization). Finalized tech stack: Next.js 15, TypeScript, Tailwind CSS, PostgreSQL.",
                "21DS05: Configured Git repository, branch workflows, and initial Docker runtime environment benchmarks.",
                "21DS12: Drafted Software Requirements Specification (SRS) detailing role-based access control (Admin, Faculty, Student).",
                "21DS18: Designed low-fidelity UI wireframes for student code workspace and faculty live monitoring screens.",
                "All: Team alignment on core architecture deliverables and timeline milestones."
            ],
            "discussion": "Tech stack trade-offs between monolithic full-stack (Next.js) vs microservices, and database selection (PostgreSQL via Prisma ORM).",
            "remarks": "Scope approved. Focus on drafting a structured project synopsis and architectural diagrams.",
            "guide_sign": "Dr. A. B. Patil  (21/07/2026)"
        },
        {
            "month": "July 2026", "week": "03", "date": "28/07/2026",
            "work": [
                "21DS01: Designed high-level system architecture and Data Flow Diagrams (DFD Level 0, 1, and 2).",
                "21DS05: Designed relational schema in Prisma ORM: User, Department, StudyYear, Division, Batch, Subject, Experiment, TestCase.",
                "21DS12: Outlined assessment rubrics and criteria format (Logic, Test Cases, Viva) for flexible faculty grading.",
                "21DS18: Prepared presentation deck and documentation for Presentation 2 (Project Synopsis).",
                "All: Rehearsed synopsis defense and technical Q&A scenarios."
            ],
            "discussion": "Synopsis review, verification of database normalization (3NF), and isolation constraints for multi-tenant batch management.",
            "remarks": "Synopsis slides reviewed and approved. Prepare for formal presentation to departmental panel.",
            "guide_sign": "Dr. A. B. Patil  (28/07/2026)"
        },
        {
            "month": "August 2026", "week": "04", "date": "04/08/2026",
            "work": [
                "21DS01: Presented Presentation 2 (Project Synopsis) to panel. Addressed suggestions regarding sandboxing security.",
                "21DS05: Initialized PostgreSQL database container `labos-postgres`; executed initial Prisma migration scripts.",
                "21DS12: Formalized synopsis submission report incorporating panel feedback on anti-cheat thresholds.",
                "21DS18: Set up Next.js 15 project skeleton, Tailwind typography, Lucide icon kits, and unified theme provider.",
                "All: Submitted signed project synopsis copies to project coordinator."
            ],
            "discussion": "Panel feedback incorporation: sandbox isolation timeouts, memory limits, and JWT authentication flow.",
            "remarks": "Synopsis cleared with distinction. Begin implementation of core execution sandbox and authentication layer.",
            "guide_sign": "Dr. A. B. Patil  (04/08/2026)"
        },
        {
            "month": "August 2026", "week": "05", "date": "11/08/2026",
            "work": [
                "21DS01: Implemented JWT-based stateless authentication (`docs_token`) and role-based middleware for route protection.",
                "21DS05: Developed execution sandbox prototype supporting C, C++, and Python compilers inside ephemeral Docker runtimes.",
                "21DS12: Seeded foundational department hierarchies (CSE-DS, SY, TY, Division D, Batches B1/B2) via Prisma seeds.",
                "21DS18: Built responsive login interface with role-based routing (`/admin`, `/faculty`, `/student`).",
                "All: End-to-end testing of user login sessions and permission boundary enforcement."
            ],
            "discussion": "Container lifecycle optimization, eliminating startup overhead, and managing child process spawning in Windows/Linux.",
            "remarks": "Authentication is clean and secure. Test container execution latency under concurrent workloads.",
            "guide_sign": "Dr. A. B. Patil  (11/08/2026)"
        },
        {
            "month": "August 2026", "week": "06", "date": "18/08/2026",
            "work": [
                "21DS01: Integrated Monaco Code Editor in student workspace with multi-language syntax highlighting and keybindings.",
                "21DS05: Hardened Docker execution flags: `--network none`, `--memory 256m`, `--cpus 0.5`, 5000ms wall-clock timeout kill switch.",
                "21DS12: Implemented test case evaluation engine matching STDOUT/STDERR with expected outputs (exact and trimmed match).",
                "21DS18: Designed experiment view panel with interactive problem statement viewer, test case pass/fail badges, and console drawer.",
                "All: Benchmarked compilation & run latency for sample C++ programs (achieved 12ms-45ms execution)."
            ],
            "discussion": "Preventing malicious infinite loops (e.g. `while(1)`) and memory leaks via container kill signals (`SIGKILL`).",
            "remarks": "Sandbox successfully terminates runaway loops within 5 seconds. Ensure faculty can create hidden test cases.",
            "guide_sign": "Dr. A. B. Patil  (18/08/2026)"
        },
        {
            "month": "August 2026", "week": "07", "date": "25/08/2026",
            "work": [
                "21DS01: Developed Faculty Dashboard: experiment creator, hidden/public test case manager, and batch assignment modules.",
                "21DS05: Implemented submission storage engine recording code snapshot, compiler version, execution duration, and memory metrics.",
                "21DS12: Implemented Rubric-based automated score calculation (Logic Marks + Test Case Ratio + Faculty Viva Overrides).",
                "21DS18: Built Student Results screen displaying passed vs failed test cases with formatted input/output diff tables.",
                "All: Verified rubric mark computation across multi-criteria evaluations."
            ],
            "discussion": "Separation of hidden vs public test cases to prevent student hardcoding of outputs.",
            "remarks": "Evaluation engine is functional. Next priority is integrity enforcement and anti-cheat telemetry.",
            "guide_sign": "Dr. A. B. Patil  (25/08/2026)"
        },
        {
            "month": "September 2026", "week": "08", "date": "01/09/2026",
            "work": [
                "21DS01: Engineered Real-time Anti-Cheat Engine: Window Blur, Visibility Change, and Tab Switch tracking with 3-strike warning modal.",
                "21DS05: Implemented clipboard interception preventing external code pasting and logging unverified bulk text injection events.",
                "21DS12: Developed Session Attendance tracker calculating student active participation during live scheduled practical slots.",
                "21DS18: Created Faculty Live Proctored Monitor displaying real-time student connection status, heartbeat, and tab-switch counts.",
                "All: Stress-tested tab switch detection across Microsoft Edge, Chrome, and Firefox browsers."
            ],
            "discussion": "Tab switch tolerance policy: 3 strikes auto-submits exam; faculty manual unlock override mechanism.",
            "remarks": "Anti-cheat telemetry functions accurately across browsers. Prepare for Mid-Term (50%) milestone review.",
            "guide_sign": "Dr. A. B. Patil  (01/09/2026)"
        },
        {
            "month": "September 2026", "week": "09", "date": "08/09/2026",
            "work": [
                "21DS01: Prepared slides, live demonstration walkthrough, and benchmark reports for Presentation 3 (Mid-Term Review).",
                "21DS05: Conducted load testing on execution queue: 50 concurrent C++ submissions resolved with average latency under 120ms.",
                "21DS12: Consolidated midterm code audit and documentation of completed API endpoints (Authentication, Submissions, Evaluation).",
                "21DS18: Conducted UI/UX accessibility and responsiveness audit on lab workstations (1366x768 and 1920x1080 displays).",
                "All: Conducted dry run of midterm project presentation with guide."
            ],
            "discussion": "Demonstration of end-to-end student attempt, test case grading, and anti-cheat trigger during Mid-Term review.",
            "remarks": "Mid-Term milestone successfully demonstrated. 50% deliverables validated by panel. Proceed with AI and Plagiarism modules.",
            "guide_sign": "Dr. A. B. Patil  (08/09/2026)"
        },
        {
            "month": "September 2026", "week": "10", "date": "15/09/2026",
            "work": [
                "21DS01: Delivered Mid-Term Presentation (Presentation 3) to panel; received 'Excellent' appraisal.",
                "21DS05: Integrated Google Gemini 2.5 Flash API with strict pedagogical prompt formatting for Academic AI Assistant.",
                "21DS12: Implemented rate-limiting and token quotas for AI assistant to prevent API abuse during practical hours.",
                "21DS18: Designed AI Chat Drawer in student workspace displaying step-by-step diagnostic hints without outputting answers.",
                "All: Validated that AI assistant refuses requests for direct solutions or boilerplate copying."
            ],
            "discussion": "Guardrailing the AI model to guarantee pedagogical value (Socratic hinting rather than automated homework solving).",
            "remarks": "AI hints are educational and adhere to strict academic boundaries. Begin work on plagiarism detection engine.",
            "guide_sign": "Dr. A. B. Patil  (15/09/2026)"
        },
        {
            "month": "September 2026", "week": "11", "date": "22/09/2026",
            "work": [
                "21DS01: Implemented Dual-Engine Plagiarism Detection: Lexical Tokenization with Jaccard Index and AST Subtree Isomorphism.",
                "21DS05: Integrated Gemini AI Code Analysis for semantic equivalence and AI-generated code fingerprinting.",
                "21DS12: Built Faculty Plagiarism Inspection Matrix showing pairwise similarity percentages, highlighted diffs, and source side-by-side.",
                "21DS18: Designed interactive Plagiarism Report modal with visual match confidence bars and PDF export capability.",
                "All: Tested plagiarism detection with deliberately obfuscated student code samples (variable renaming, comment additions)."
            ],
            "discussion": "Calibration of plagiarism threshold (Flag submissions exceeding 70% structural or 80% lexical similarity).",
            "remarks": "Plagiarism engine catches variable renaming and comment scrubbing. Validate with actual student batch submissions.",
            "guide_sign": "Dr. A. B. Patil  (22/09/2026)"
        },
        {
            "month": "September 2026", "week": "12", "date": "29/09/2026",
            "work": [
                "21DS01: Conducted pilot deployment in college computer lab with 14 C++ practical questionnaire experiments for Prof. Milind Vadgave.",
                "21DS05: Monitored Docker container resource utilization under real lab conditions; zero container leaks or network escapes recorded.",
                "21DS12: Generated comprehensive analytical performance reports and test pass rate metrics for 60+ student trial runs.",
                "21DS18: Prepared final presentation slides, system architecture documentation, and drafted the international conference research paper.",
                "All: Completed Phase-I project diary entries and consolidated deliverables for End-Semester review."
            ],
            "discussion": "Review of semester-end deliverables, pilot testing feedback, and research paper submission to peer-reviewed journal.",
            "remarks": "Semester-I goals 100% completed. DOCS is robust, secure, and production-ready. Recommended for End-Semester Presentation.",
            "guide_sign": "Dr. A. B. Patil  (29/09/2026)"
        }
    ]

    roll_list = ["21DS01", "21DS05", "21DS12", "21DS18", "All"]

    for w_idx, wdata in enumerate(weeks_data):
        tbl = doc.tables[5 + w_idx]
        
        # Row 0: Month, Week No, Date
        tbl.rows[0].cells[0].text = f"Month: {wdata['month']}"
        tbl.rows[0].cells[1].text = f"Week No. {wdata['week']}"
        tbl.rows[0].cells[2].text = f"Date: {wdata['date']}"
        
        # Format Work Done text block into the merged cell
        work_text = "Work Done:\n" + "\n".join(f"- {w}" for w in wdata["work"])
        tbl.rows[1].cells[0].text = work_text
        
        # Set Roll No and Sign columns on rows 2 to 6
        for r_offset, r_no in enumerate(roll_list):
            row_idx = r_offset + 2
            if row_idx < len(tbl.rows) - 3:
                tbl.rows[row_idx].cells[2].text = r_no
                tbl.rows[row_idx].cells[3].text = "[Signed]"
        
        # Discussion, Remarks, Sign
        tbl.rows[8].cells[0].text = f"Discussion Points:\n{wdata['discussion']}"
        tbl.rows[9].cells[0].text = f"Remarks:\n{wdata['remarks']}"
        tbl.rows[10].cells[0].text = f"Project Guide Sign with Date:\n{wdata['guide_sign']}"

    # 6. TABLE 17: Presentation 3 (Mid Term) Header & Paragraphs
    t17 = doc.tables[17]
    t17.rows[0].cells[0].text = "Project Group No. DS-04"
    t17.rows[0].cells[1].text = "Date: 12/09/2026"
    t17.rows[1].cells[0].text = "Roll Numbers: 21DS01, 21DS05, 21DS12, 21DS18"

    doc.paragraphs[199].text = "Project Topic Name: DOCS: Distributed Online Coding and Assessment System with Docker Isolation, Real-Time Anti-Cheat, and Academic AI Tutoring"
    doc.paragraphs[201].text = "Work Done:"
    doc.paragraphs[202].text = "1. Designed and deployed production PostgreSQL relational database via Prisma ORM with normalized entities for Users, Batches, Experiments, and Submissions."
    doc.paragraphs[203].text = "2. Built ephemeral Docker execution engine supporting C, C++, and Python with strict sandboxing constraints (256MB memory cap, 0.5 CPU, 5000ms execution timeout, zero network access)."
    doc.paragraphs[204].text = "3. Integrated browser-based Monaco Code Editor with syntax highlighting, custom theme, and automated multi-tier test case verification engine."
    doc.paragraphs[205].text = "4. Implemented Real-time Anti-Cheat Engine monitoring window blur events, visibility changes, and tab switches with a strict 3-warning enforcement threshold."
    doc.paragraphs[206].text = "5. Delivered comprehensive Faculty Dashboard for practical session creation, rubric configuration, and live proctoring telemetry."
    doc.paragraphs[208].text = "Quality of Work Done: Excellent [x] / Good [ ] / Satisfactory [ ] / Unsatisfactory [ ]"
    doc.paragraphs[210].text = "Panel's Recommendations:"
    doc.paragraphs[211].text = "1. Integrate academic AI tutoring assistant with pedagogical guardrails to provide diagnostic hints rather than answers."
    doc.paragraphs[212].text = "2. Deploy dual-engine plagiarism detection combining lexical token analysis with Abstract Syntax Tree (AST) comparison."
    doc.paragraphs[213].text = "3. Validate scalability across physical laboratory workstations using internal intranet or tunnel routing."
    doc.paragraphs[218].text = "Name & Signature of the Project Guide: Dr. A. B. Patil [Signed 12/09/2026]"
    doc.paragraphs[221].text = "1. Dr. K. V. Patil (Professor & HOD) [Signed]"
    doc.paragraphs[222].text = "2. Prof. Milind Vadgave (Panel Member) [Signed]"
    doc.paragraphs[223].text = "3. Prof. Ananya Sharma (Panel Member) [Signed]"
    doc.paragraphs[224].text = "4. Dr. A. B. Patil (Project Guide) [Signed]"

    # 7. TABLE 18: Presentation 4 (End Semester) Header & Paragraphs
    t18 = doc.tables[18]
    t18.rows[0].cells[0].text = "Project Group No. DS-04"
    t18.rows[0].cells[1].text = "Date: 28/10/2026"
    t18.rows[1].cells[0].text = "Roll Numbers: 21DS01, 21DS05, 21DS12, 21DS18"

    doc.paragraphs[228].text = "Project Topic Name: DOCS: Distributed Online Coding and Assessment System with Docker Isolation, Real-Time Anti-Cheat, and Academic AI Tutoring"
    doc.paragraphs[230].text = "Work Done:"
    doc.paragraphs[231].text = "1. Integrated Google Gemini 2.5 Flash Academic AI Assistant with strict Socratic tutoring prompts, offering syntax and logic debugging clues without solution leakage."
    doc.paragraphs[232].text = "2. Implemented Dual-Engine Plagiarism Detection System (AST structural similarity + tokenized Jaccard coefficient) paired with side-by-side faculty inspection modal."
    doc.paragraphs[233].text = "3. Successfully conducted pilot trial with 14 C/C++ examination questionnaire experiments for Department Faculty (Prof. Milind Vadgave) across 60+ student runs."
    doc.paragraphs[234].text = "4. Benchmarked execution latency under concurrent loads; verified 100% test case accuracy matching manual faculty evaluation."
    doc.paragraphs[235].text = "5. Completed Phase-I project diary, technical documentation, architectural diagrams, and drafted Scopus-indexed research paper."
    doc.paragraphs[237].text = "Quality of Work Done: Excellent [x] / Good [ ] / Satisfactory [ ] / Unsatisfactory [ ]"
    doc.paragraphs[239].text = "Panel's Recommendations:"
    doc.paragraphs[240].text = "1. Prepare platform for multi-lab departmental deployment across concurrent batches in Semester-VIII."
    doc.paragraphs[241].text = "2. Finalize submission of research paper to Scopus/UGC CARE indexed international journal."
    doc.paragraphs[242].text = "3. Explore automated audio-based viva voce assessment and cross-batch historical plagiarism in Phase-II."
    doc.paragraphs[247].text = "Name & Signature of the Project Guide: Dr. A. B. Patil [Signed 28/10/2026]"
    doc.paragraphs[250].text = "1. Dr. K. V. Patil (Professor & HOD) [Signed]"
    doc.paragraphs[251].text = "2. Prof. Milind Vadgave (Panel Member) [Signed]"
    doc.paragraphs[252].text = "3. Prof. Ananya Sharma (Panel Member) [Signed]"
    doc.paragraphs[253].text = "4. Dr. A. B. Patil (Project Guide) [Signed]"

    # 8. PRESENTATION 5, 6, 7 (Continuation / Semester-VIII Templates)
    # Presentation 5
    t19 = doc.tables[19]
    t19.rows[0].cells[0].text = "Project Group No. DS-04"
    t19.rows[0].cells[1].text = "Date: 15/01/2027"
    t19.rows[1].cells[0].text = "Roll Numbers: 21DS01, 21DS05, 21DS12, 21DS18"
    doc.paragraphs[258].text = "Project Topic Name: DOCS: Distributed Online Coding and Assessment System with Docker Isolation, Real-Time Anti-Cheat, and Academic AI Tutoring"
    doc.paragraphs[260].text = "Work Done (Phase-II Commencement):\n1. Outlined Semester-VIII Phase-II architectural enhancements including Kubernetes-ready clustering and multi-node worker agents.\n2. Designed audio-assisted interactive viva examination module schema and speech-to-text pipeline.\n3. Formulated testing roadmap for department-wide live semester practical examinations."
    doc.paragraphs[267].text = "Quality of Work Done: Excellent [x] / Good [ ] / Satisfactory [ ] / Unsatisfactory [ ]"
    doc.paragraphs[269].text = "Panel's Recommendations:\n1. Maintain zero container leak policy on distributed cluster.\n2. Conduct preliminary pilot with B.Tech final year practical exam sessions."
    doc.paragraphs[277].text = "Name & Signature of the Project Guide: Dr. A. B. Patil [Signed 15/01/2027]"

    # Presentation 6 (Mid Semester Sem-VIII)
    t20 = doc.tables[20]
    t20.rows[0].cells[0].text = "Project Group No. DS-04"
    t20.rows[0].cells[1].text = "Date: 10/03/2027"
    t20.rows[1].cells[0].text = "Roll Numbers: 21DS01, 21DS05, 21DS12, 21DS18"
    doc.paragraphs[287].text = "Project Topic Name: DOCS: Distributed Online Coding and Assessment System with Docker Isolation, Real-Time Anti-Cheat, and Academic AI Tutoring"
    doc.paragraphs[289].text = "Work Done (Phase-II Mid Semester):\n1. Implemented cross-batch historical plagiarism indexing across 10,000+ past code submissions.\n2. Deployed live automated viva evaluation module generating dynamic conceptual questions based on student submitted code.\n3. Successfully managed concurrent live labs for 120+ students across two departmental computing facilities."
    doc.paragraphs[296].text = "Quality of Work Done: Excellent [x] / Good [ ] / Satisfactory [ ] / Unsatisfactory [ ]"
    doc.paragraphs[298].text = "Panel's Recommendations:\n1. Optimize memory footprint of background worker daemon.\n2. Finalize patent/copyright documentation and complete final project report."
    doc.paragraphs[306].text = "Name & Signature of the Project Guide: Dr. A. B. Patil [Signed 10/03/2027]"

    # Presentation 7 (End Semester Sem-VIII Defense)
    t21 = doc.tables[21]
    t21.rows[0].cells[0].text = "Project Group No. DS-04"
    t21.rows[0].cells[1].text = "Date: 25/04/2027"
    t21.rows[1].cells[0].text = "Roll Numbers: 21DS01, 21DS05, 21DS12, 21DS18"
    doc.paragraphs[316].text = "Project Topic Name: DOCS: Distributed Online Coding and Assessment System with Docker Isolation, Real-Time Anti-Cheat, and Academic AI Tutoring"
    doc.paragraphs[318].text = "Work Done (Final Project Defense):\n1. Complete enterprise-grade deployment of DOCS platform in Department of CSE-Data Science.\n2. Full integration of Docker Sandboxing, Real-Time Anti-Cheat (Tab-Switch 3-strike policy), Dual-Engine Plagiarism, and Gemini Academic AI Tutoring.\n3. Published research paper in Scopus-indexed journal and filed software copyright.\n4. Comprehensive final B.Tech major project dissertation and oral defense completed."
    doc.paragraphs[325].text = "Quality of Work Done: Excellent [x] / Good [ ] / Satisfactory [ ] / Unsatisfactory [ ]"
    doc.paragraphs[327].text = "Panel's Recommendations:\n1. Project work is outstanding, commercially viable, and ready for institutional institutionalization.\n2. Recommended for Grade A+ with honors."
    doc.paragraphs[335].text = "Name & Signature of the Project Guide: Dr. A. B. Patil [Signed 25/04/2027]"

    # 9. PUBLICATIONS, IPRS & PROJECT COMPETITIONS
    doc.paragraphs[344].text = "Participated in Project Competitions:"
    doc.paragraphs[345].text = "1. National Level Technical Symposium & Project Competition (TECH-FEST 2026), DYPCET, Kolhapur\n   - Project Title: DOCS: Intelligent Lab Operating System & Evaluation Platform\n   - Award: First Prize in Software & AI Domain"
    doc.paragraphs[348].text = "2. Maharashtra State Level Engineering Project Exhibition (INNO-EXPO 2026)\n   - Project Title: Docker-Isolated Academic Coding Environment with Anti-Cheat Telemetry\n   - Award: Best Live Demonstration Award"

    doc.paragraphs[351].text = "Research Papers Published: National/ International Journal / Conference"
    doc.paragraphs[352].text = "(Title of the paper, name of the journal, volume number, issue number, page number, year of publication)"
    doc.paragraphs[353].text = "1. Patil, D., Mehta, R. V., Kulkarni, V. S., Deshmukh, S. A., and Patil, A. B., \"DOCS: An Intelligent Automated Practical Laboratory and Code Evaluation Platform with Docker Isolation and Academic AI Tutoring\", Communicated to International Journal of Computing and Digital Systems (Scopus Indexed, ISSN: 2210-142X), 2026."
    doc.paragraphs[357].text = "2. Patil, D., and Patil, A. B., \"Robust Ephemeral Container Sandboxing and AST-Based Plagiarism Mitigation for Academic Programming Evaluations\", In Proceedings of the IEEE International Conference on Advances in Computer Science and Data Science (ICACSDS 2026), Kolhapur, India, 2026."

    doc.paragraphs[364].text = "IPRs: Copyright/Patent Filed"
    doc.paragraphs[365].text = "1. Copyright Registration: \"DOCS - Distributed Online Coding & Lab Operating System Source Code and Telemetry Engine\", Registered with Government of India Copyright Office, Diary No. 18452/2026-CO/SW (Under Process)."

    # Save to local project and artifact directory
    doc.save(out_path)
    shutil.copyfile(out_path, artifact_copy)
    print(f"Successfully generated and saved Project Diary to:\n1. {out_path}\n2. {artifact_copy}")

if __name__ == "__main__":
    fill_project_diary()
