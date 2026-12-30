'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import PublicNavbar from './PublicNavbar';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  GraduationCap,
  Lock,
  ShieldCheck,
  Sparkles,
  Terminal,
  UserCheck,
  AlertTriangle,
} from 'lucide-react';

export default function LandingPortal() {
  const [activeNav, setActiveNav] = useState<'home' | 'manual'>('home');
  const [manualRole, setManualRole] = useState<'student' | 'faculty'>('student');

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#user-manual') {
      setActiveNav('manual');
    }
  }, []);

  const scrollToSection = (id: 'home' | 'user-manual') => {
    setActiveNav(id === 'home' ? 'home' : 'manual');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <PublicNavbar
        active={activeNav}
        onSelectHome={() => scrollToSection('home')}
        onSelectManual={() => scrollToSection('user-manual')}
      />

      {/* SECTION 1: HOME */}
      <section
        id="home"
        className="relative overflow-hidden border-b border-slate-200/80 bg-white"
      >
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-70" />
        <div className="absolute -top-36 left-1/2 -translate-x-1/2 w-[500px] h-72 bg-indigo-200/35 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-semibold">
              <Terminal className="w-3.5 h-3.5" />
              <span>AI-Powered Virtual Programming Environment</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Digital Online Coding System{' '}
              <span className="text-indigo-600">(DOCS)</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
              An institutional laboratory platform for live coding practicals, isolated multi-language execution, automated test-case evaluation, proctoring, and AI-guided academic learning.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/login"
                className="w-full sm:w-auto px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-sm transition-all shadow-sm flex items-center justify-center gap-2 group"
              >
                <span>Login to Workspace</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <button
                type="button"
                onClick={() => scrollToSection('user-manual')}
                className="w-full sm:w-auto px-6 py-3 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-semibold rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-indigo-600" />
                <span>Read User Manual</span>
              </button>
            </div>
          </div>

          {/* Core Feature Cards */}
          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-slate-50/70 border border-slate-200/90 rounded-2xl p-6 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200/80 flex items-center justify-center text-indigo-600">
                <Code2 className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-bold text-slate-900">Sandboxed Code Execution</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Write and execute Python 3, C, C++, and Java 17 inside isolated Docker containers with automated public and hidden test-case scoring.
              </p>
            </div>

            <div className="bg-slate-50/70 border border-slate-200/90 rounded-2xl p-6 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-600">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-bold text-slate-900">Live Proctoring &amp; Integrity</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Real-time lab attendance, 3-tab-switch workspace lockout with instant faculty unlock, plus 4-gram plagiarism and AI-code auditing.
              </p>
            </div>

            <div className="bg-slate-50/70 border border-slate-200/90 rounded-2xl p-6 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200/80 flex items-center justify-center text-purple-600">
                <Sparkles className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-bold text-slate-900">Socratic AI Academic Tutor</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Get step-by-step debugging hints, syntax help, and algorithm guidance formatted with readable code blocks without spoiling solutions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: USER MANUAL */}
      <section id="user-manual" className="py-14 sm:py-16 px-4 sm:px-6 flex-1">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-200/70 text-slate-700 text-[11px] font-semibold uppercase tracking-wider">
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
              <span>Platform Guide</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              DOCS User Manual
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Follow the quick-start checklist below before your practical session, or select your role for detailed instructions.
            </p>
          </div>

          {/* 1. Quick-Start Checklist (Option 2) */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-2xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  60-Second Live Lab Quick-Start Checklist
                </h3>
                <p className="text-xs text-slate-500">
                  Essential steps for students joining a scheduled practical evaluation.
                </p>
              </div>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
              >
                <span>Open Login Screen</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <span className="text-[11px] font-mono font-bold text-indigo-600">STEP 01</span>
                <h4 className="text-xs font-bold text-slate-900">Sign In with Academic ID</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Click <strong>Login</strong> in the taskbar and sign in using your college email and password. Use one browser window per account.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <span className="text-[11px] font-mono font-bold text-indigo-600">STEP 02</span>
                <h4 className="text-xs font-bold text-slate-900">Enter Active Live Lab</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Under <strong>Practical Lab Sessions</strong>, click the green <strong>Enter Live Lab</strong> button to mark your attendance automatically.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <span className="text-[11px] font-mono font-bold text-indigo-600">STEP 03</span>
                <h4 className="text-xs font-bold text-slate-900">Stay on the Exam Tab</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Live proctored labs enforce a <strong>3-tab-switch limit</strong>. Switching away 3 times locks the workspace until your faculty unlocks you.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <span className="text-[11px] font-mono font-bold text-indigo-600">STEP 04</span>
                <h4 className="text-xs font-bold text-slate-900">Write, Run &amp; Clear Levels</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Select your language (Python, C, C++, or Java), click <strong>Run Code</strong>, inspect console output, and progress through levels.
                </p>
              </div>
            </div>
          </div>

          {/* 2. Role-by-Role Interactive Manual Tabs (Option 1) */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-2xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Role-by-Role User Manual
                </h3>
                <p className="text-xs text-slate-500">
                  Switch between Student and Faculty guides.
                </p>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setManualRole('student')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    manualRole === 'student'
                      ? 'bg-white text-indigo-600 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Student</span>
                </button>
                <button
                  type="button"
                  onClick={() => setManualRole('faculty')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    manualRole === 'faculty'
                      ? 'bg-white text-emerald-600 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Faculty</span>
                </button>
              </div>
            </div>

            {manualRole === 'student' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-600 leading-relaxed">
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                    Coding Workspace &amp; Grading
                  </h4>
                  <ul className="space-y-2 list-disc pl-5">
                    <li><strong>Practical Lab Sessions:</strong> Active sessions show a green <em>ACTIVE</em> badge and mark attendance the moment you enter. Completed or catalog labs open in unproctored <em>Practice Mode</em>.</li>
                    <li><strong>Supported Languages:</strong> Choose Python 3, C (GCC), C++ (G++), or Java 17 (use <code className="px-1 py-0.5 bg-slate-100 rounded font-mono text-[11px]">public class Main</code> for Java).</li>
                    <li><strong>Test Cases:</strong> Public samples show input, expected output, and actual output. Hidden academic cases verify logic without exposing hidden test inputs.</li>
                    <li><strong>Sequential Levels:</strong> Pass Level 1 to unlock Level 2 and subsequent challenge levels in multi-question experiments.</li>
                  </ul>
                </div>
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    Proctoring, Assignments &amp; AI Tutor
                  </h4>
                  <ul className="space-y-2 list-disc pl-5">
                    <li><strong>Tab-Switch Lockout:</strong> Leaving the browser tab 3 times during a live lab locks the workspace and notifies your faculty invigilator. Wait on the lock screen—once unlocked by faculty, it resumes automatically within 3 seconds.</li>
                    <li><strong>Clipboard Guard:</strong> External pasting into the editor is blocked during strict exam mode.</li>
                    <li><strong>Course Assignments:</strong> Upload PDF, ZIP, images, or source files before the deadline to avoid automatic per-day late penalties.</li>
                    <li><strong>Academic AI Assistant:</strong> Ask conceptual or debugging questions in the AI tab for formatted hints and explanations.</li>
                  </ul>
                </div>
              </div>
            )}

            {manualRole === 'faculty' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-600 leading-relaxed">
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Experiments &amp; Live Session Control
                  </h4>
                  <ul className="space-y-2 list-disc pl-5">
                    <li><strong>Course Experiments:</strong> Create experiments with multi-level questions (Easy/Medium/Hard), public sample cases, and hidden evaluation test cases—or bulk import via Excel/CSV.</li>
                    <li><strong>Start Live Lab:</strong> Schedule a 2-hour batch session or click <strong>Start Live Session</strong> so its status becomes <em>ACTIVE</em> and students can check in.</li>
                    <li><strong>Live Roster &amp; Unlocking:</strong> Monitor active student heartbeats and tab-switch counters in real time. Click <strong>Allow to Continue</strong> beside any locked student to reset their counter and resume their exam.</li>
                  </ul>
                </div>
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-emerald-600" />
                    Plagiarism Audit, AI Detection &amp; Marks
                  </h4>
                  <ul className="space-y-2 list-disc pl-5">
                    <li><strong>Plagiarism &amp; AI Audit:</strong> Run session-wide scans combining 4-gram Jaccard peer similarity pairs with heuristic + Gemini AI-origin likelihood scoring.</li>
                    <li><strong>Rubric Grading:</strong> Inspect submitted source code line-by-line, score rubric criteria, and publish final marks and leaderboards to students.</li>
                    <li><strong>Attendance Analytics:</strong> Review per-session attendance logs and automatic 75% eligibility tracking across assigned batches.</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-5 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>DOCS V1 — Digital Online Coding System (AY 2026–2027)</span>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-indigo-600 transition-colors">
              Privacy &amp; Terms
            </Link>
            <a href="mailto:support@docs.edu" className="hover:text-indigo-600 transition-colors">
              Lab Support: support@docs.edu
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
