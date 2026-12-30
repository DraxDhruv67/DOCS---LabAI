'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import SidebarLayout from '@/components/SidebarLayout';
import TimetableMonthView from '@/components/TimetableMonthView';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import {
  Code2,
  Clock,
  Play,
  CheckCircle2,
  FileText,
  Trophy,
  Sparkles,
  Send,
  Calendar,
  Upload,
  Lock,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  GraduationCap,
  Layers,
  ArrowRight,
  Terminal,
  AlertTriangle,
  XCircle,
  RotateCcw,
  ShieldCheck,
  Maximize2,
  Minimize2,
  ShieldAlert,
  CalendarCheck,
  User,
  TrendingUp,
  BarChart2,
  AlertCircle,
} from 'lucide-react';

export default function StudentDashboard() {
  const studentTabs = [
    { id: 'sessions', label: 'Practical Lab Sessions', icon: Clock },
    { id: 'attendance', label: 'My Lab Attendance', icon: CalendarCheck },
    { id: 'experiments', label: 'Course Experiments', icon: FileText },
    { id: 'timetable', label: 'Timetable Schedule', icon: Calendar },
    { id: 'assignments', label: 'Course Assignments', icon: Upload },
    { id: 'ai', label: 'Academic AI Assistant', icon: Sparkles },
    { id: 'profile', label: 'Student Profile', icon: User },
  ];

  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'sessions' | 'experiments' | 'timetable' | 'assignments' | 'ai' | 'attendance' | 'profile'>(
    'sessions'
  );

  // Data states
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [experiments, setExperiments] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [timetableSlots, setTimetableSlots] = useState<any[]>([]);

  // Selected experiment & workspace view
  const [activeSessionInfo, setActiveSessionInfo] = useState<any>(null);
  const [selectedExperiment, setSelectedExperiment] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [activeQuestion, setActiveQuestion] = useState<any>(null);
  const [passedQuestions, setPassedQuestions] = useState<Set<string>>(new Set());

  const DEFAULT_CODE_TEMPLATES: Record<string, string> = {
    python: 'def solve():\n    # Read input and implement your solution\n    import sys\n    lines = sys.stdin.read().splitlines()\n    if lines:\n        print(lines[0])\n\nif __name__ == "__main__":\n    solve()',
    cpp: '#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string line;\n    if (getline(cin, line)) {\n        cout << line << endl;\n    }\n    return 0;\n}',
    c: '#include <stdio.h>\n\nint main() {\n    char buffer[1024];\n    if (fgets(buffer, sizeof(buffer), stdin)) {\n        printf("%s", buffer);\n    }\n    return 0;\n}',
    java: 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNextLine()) {\n            System.out.println(sc.nextLine());\n        }\n    }\n}',
  };

  // Coding workspace state
  const [selectedLanguage, setSelectedLanguage] = useState<string>('python');
  const [code, setCode] = useState<string>(DEFAULT_CODE_TEMPLATES['python']);

  const [executing, setExecuting] = useState(false);
  const [execResult, setExecResult] = useState<any>(null);
  const [execError, setExecError] = useState<string | null>(null);
  const [showResultPopup, setShowResultPopup] = useState(false);
  const [attempts, setAttempts] = useState<any[]>([]);

  // Anti-Cheat & Full Screen Workspace States
  const MAX_TAB_SWITCHES = 3;
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [isExamLocked, setIsExamLocked] = useState(false);
  const [showTabSwitchWarning, setShowTabSwitchWarning] = useState(false);
  const [pasteAttempts, setPasteAttempts] = useState(0);
  const [showPasteWarning, setShowPasteWarning] = useState(false);
  const [strictAntiCheat, setStrictAntiCheat] = useState(true);

  // Tab switch listener: strictly active for LIVE (ACTIVE) Lab sessions
  useEffect(() => {
    const handleVisibilityChange = async () => {
      // ONLY enforce and lock during LIVE LAB sessions
      const isLiveLab = activeSessionInfo?.status === 'ACTIVE';

      if (document.hidden && selectedExperiment && isLiveLab && !isExamLocked) {
        try {
          const res = await fetch('/api/student/sessions/violation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sessionId: activeSessionInfo.id }),
          });
          const data = await res.json();
          if (data.success) {
            if (data.isLive === false) {
              setActiveSessionInfo((prev: any) =>
                prev ? { ...prev, status: data.sessionStatus || 'COMPLETED' } : prev
              );
              return;
            }
            setTabSwitchCount(data.tabSwitchCount);
            setShowTabSwitchWarning(true);
            if (data.isLocked) {
              setIsExamLocked(true);
            }
          }
        } catch (err) {
          console.warn('Tab violation log error:', err);
        }
      }
    };

    const handleFullscreenChange = () => {
      setIsFullScreen(!!document.fullscreenElement);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [selectedExperiment, activeSessionInfo, isExamLocked]);

  // Live Lab Heartbeat & Instant Faculty-Unlock Listener
  useEffect(() => {
    if (!selectedExperiment || !activeSessionInfo?.id) return;

    const checkHeartbeatAndStatus = async () => {
      try {
        const res = await fetch('/api/student/sessions/heartbeat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: activeSessionInfo.id }),
        });
        const data = await res.json();
        if (data.success) {
          if (data.sessionStatus && data.sessionStatus !== activeSessionInfo.status) {
            setActiveSessionInfo((prev: any) =>
              prev ? { ...prev, status: data.sessionStatus } : prev
            );
          }
          if (data.isLocked) {
            setIsExamLocked(true);
            setTabSwitchCount(data.tabSwitchCount || MAX_TAB_SWITCHES);
          } else if (data.unlockedByFaculty && isExamLocked) {
            // Faculty unlocked the student!
            setIsExamLocked(false);
            setTabSwitchCount(0);
            setShowTabSwitchWarning(false);
          }
        }
      } catch (err) {
        console.warn('Heartbeat error:', err);
      }
    };

    // Heartbeat every 15s normally, or every 3s when locked waiting for faculty unlock
    checkHeartbeatAndStatus();
    const interval = setInterval(checkHeartbeatAndStatus, isExamLocked ? 3000 : 15000);
    return () => clearInterval(interval);
  }, [selectedExperiment, activeSessionInfo, isExamLocked]);

  const toggleFullScreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullScreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullScreen(false);
      }
    } catch (err) {
      console.warn('Fullscreen toggle:', err);
    }
  };

  const handlePasteInEditor = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (strictAntiCheat) {
      e.preventDefault();
      setPasteAttempts((prev) => prev + 1);
      setShowPasteWarning(true);
    }
  };

  // Assignment submission modal state
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
  const [submissionFile, setSubmissionFile] = useState<File | null>(null);
  const [textSolution, setTextSolution] = useState('');
  const [submittingAssignment, setSubmittingAssignment] = useState(false);
  const [assignmentMessage, setAssignmentMessage] = useState('');

  // AI Chat state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiMessages, setAiMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    { sender: 'ai', text: 'Hello! I am your DOCS AI academic assistant. Ask for algorithm clarifications, logic debugging, or syntax suggestions.' },
  ]);
  const [aiLoading, setAiLoading] = useState(false);

  // Attendance state
  const [attendanceData, setAttendanceData] = useState<any>(null);
  const [loadingAttendance, setLoadingAttendance] = useState(false);

  // Fetch attendance data
  const fetchStudentAttendance = () => {
    setLoadingAttendance(true);
    fetch('/api/attendance')
      .then((res) => res.json())
      .then((d) => {
        if (d.role === 'STUDENT') {
          setAttendanceData(d);
        }
      })
      .catch((err) => console.error('[Attendance Fetch Error]', err))
      .finally(() => setLoadingAttendance(false));
  };

  // Fetch attendance when attendance tab is selected
  useEffect(() => {
    if (activeTab === 'attendance') {
      fetchStudentAttendance();
    }
  }, [activeTab]);

  // Profile states
  const [profileData, setProfileData] = useState<any>(null);
  const [profileName, setProfileName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profileMsg, setProfileMsg] = useState<{ success?: boolean; text: string } | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);

  // Fetch profile when profile tab is selected
  useEffect(() => {
    if (activeTab === 'profile') {
      fetchStudentProfile();
    }
  }, [activeTab]);

  const fetchStudentProfile = () => {
    fetch('/api/users/profile')
      .then((res) => res.json())
      .then((d) => {
        if (d.user) {
          setProfileData(d);
          setProfileName(d.user.name);
        }
      });
  };

  const handleUpdateStudentProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    if (newPassword && newPassword !== confirmPassword) {
      setProfileMsg({ success: false, text: 'New passwords do not match' });
      return;
    }
    setProfileSaving(true);
    try {
      const res = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: profileName,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update profile');
      setProfileMsg({ success: true, text: 'Profile updated successfully!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      fetchStudentProfile();
    } catch (err: any) {
      setProfileMsg({ success: false, text: err.message || 'Error updating profile' });
    } finally {
      setProfileSaving(false);
    }
  };

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        setUser(data.user);
        if (data.user) loadStudentData(data.user);
      });
  }, []);

  const loadStudentData = (currentUser: any) => {
    fetch('/api/student/subjects')
      .then((res) => res.json())
      .then((d) => {
        const subs = d.subjects || [];
        setSubjects(subs);
        if (subs.length > 0) {
          setSelectedSubjectId(subs[0].id);
          fetchSubjectExperiments(subs[0].id);
        }
      });

    fetch('/api/faculty/sessions')
      .then((res) => res.json())
      .then((d) => setSessions(d.sessions || []));

    fetch('/api/faculty/assignments')
      .then((res) => res.json())
      .then((d) => setAssignments(d.assignments || []));

    if (currentUser.batchId) {
      fetch(`/api/admin/timetable?batchId=${currentUser.batchId}`)
        .then((res) => res.json())
        .then((d) => setTimetableSlots(d.timetableSlots || []));
    }

    fetchStudentAttendance();
  };

  const fetchSubjectExperiments = (subjectId: string) => {
    fetch(`/api/faculty/experiments?subjectId=${subjectId}`)
      .then((res) => res.json())
      .then((d) => setExperiments(d.experiments || []));
  };

  const handleOpenExperimentWorkspace = (exp: any, sessionObj: any = null) => {
    setSelectedExperiment(exp);
    setActiveSessionInfo(sessionObj);
    setExecResult(null);

    const difficultyOrder: Record<string, number> = { EASY: 1, MEDIUM: 2, HARD: 3 };
    const qList = [...(exp.questions || [])].sort((a: any, b: any) => {
      const diffA = difficultyOrder[a.difficulty?.toUpperCase()] || 2;
      const diffB = difficultyOrder[b.difficulty?.toUpperCase()] || 2;
      return diffA - diffB;
    });
    setQuestions(qList);

    const currentSessId = sessionObj?.id || sessions[0]?.id;
    const url = currentSessId ? `/api/student/attempts?sessionId=${currentSessId}` : '/api/student/attempts';
    fetch(url)
      .then((res) => res.json())
      .then((d) => {
        const passedIds = new Set<string>();
        (d.attempts || []).forEach((a: any) => {
          if (a.status === 'PASSED') {
            passedIds.add(a.questionId);
          }
        });
        setPassedQuestions(passedIds);

        if (qList.length > 0) {
          const firstUnsolved = qList.find((q: any) => !passedIds.has(q.id)) || qList[0];
          setActiveQuestion(firstUnsolved);
          if (currentSessId) {
            fetchAttempts(currentSessId, firstUnsolved.id);
          }
        }
      })
      .catch(() => {
        if (qList.length > 0) setActiveQuestion(qList[0]);
      });
  };

  const handleEnterLabSession = async (session: any) => {
    let resolvedSession = session;
    try {
      const res = await fetch('/api/student/sessions/entry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: session.id }),
      });
      const data = await res.json();
      if (data.sessionStatus || typeof data.isLive === 'boolean') {
        resolvedSession = {
          ...session,
          status: data.isLive ? 'ACTIVE' : (data.sessionStatus || session.status),
        };
      }
      if (data.isLocked) {
        setIsExamLocked(true);
        setTabSwitchCount(data.tabSwitchCount || MAX_TAB_SWITCHES);
      } else {
        setIsExamLocked(false);
        setTabSwitchCount(data.tabSwitchCount || 0);
      }
    } catch (err) {
      console.warn('Session entry error:', err);
    }

    if (resolvedSession.experiment) {
      handleOpenExperimentWorkspace(resolvedSession.experiment, resolvedSession);
    } else {
      const res = await fetch(`/api/faculty/experiments?subjectId=${resolvedSession.subjectId}`);
      const data = await res.json();
      if (data.experiments && data.experiments.length > 0) {
        handleOpenExperimentWorkspace(data.experiments[0], resolvedSession);
      }
    }
  };

  const handleRunCode = async () => {
    if (!activeQuestion) return;
    const sessId = activeSessionInfo?.id || sessions[0]?.id || 'practice_session';
    setExecuting(true);
    setExecError(null);

    try {
      const res = await fetch('/api/student/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: sessId,
          questionId: activeQuestion.id,
          code,
          language: selectedLanguage,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        const msg = data.error || 'Failed to execute code';
        setExecError(msg);
        return;
      }

      setExecResult(data.executionResult);
      setShowResultPopup(true);
      fetchAttempts(sessId, activeQuestion.id);

      if (data.executionResult?.status === 'PASSED') {
        setPassedQuestions((prev) => new Set([...Array.from(prev), activeQuestion.id]));
      }
    } catch (err: any) {
      console.error('Execution error:', err);
      setExecError(err?.message || 'Network or server timeout while executing code. Please try again.');
    } finally {
      setExecuting(false);
    }
  };

  const handleProceedToNextLevel = (nextQ: any) => {
    setActiveQuestion(nextQ);
    setExecResult(null);
    if (DEFAULT_CODE_TEMPLATES[selectedLanguage]) {
      setCode(DEFAULT_CODE_TEMPLATES[selectedLanguage]);
    }
    const currentSessId = activeSessionInfo?.id || sessions[0]?.id;
    if (currentSessId) fetchAttempts(currentSessId, nextQ.id);
  };

  const fetchAttempts = (sessionId: string, questionId: string) => {
    fetch(`/api/student/attempts?sessionId=${sessionId}&questionId=${questionId}`)
      .then((res) => res.json())
      .then((d) => setAttempts(d.attempts || []));
  };

  const handleSubmitAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssignment) return;
    setSubmittingAssignment(true);
    setAssignmentMessage('');

    let uploadedFileUrl = '';
    let uploadedFileName = '';
    let uploadedFileSize = 0;

    try {
      if (submissionFile) {
        const formData = new FormData();
        formData.append('file', submissionFile);
        const uploadRes = await fetch('/api/uploads', {
          method: 'POST',
          body: formData,
        });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) {
          throw new Error(uploadData.error || 'Failed to upload file');
        }
        uploadedFileUrl = uploadData.fileUrl;
        uploadedFileName = uploadData.fileName;
        uploadedFileSize = uploadData.fileSize;
      }

      const res = await fetch('/api/student/assignments/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignmentId: selectedAssignment.id,
          fileUrl: uploadedFileUrl || null,
          fileName: uploadedFileName || null,
          fileSize: uploadedFileSize || 0,
          textSolution: textSolution || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');

      setAssignmentMessage('Assignment submitted successfully!');
      setSelectedAssignment(null);
      setSubmissionFile(null);
      setTextSolution('');
      if (user) loadStudentData(user);
    } catch (err: any) {
      setAssignmentMessage(err.message || 'Failed to submit assignment');
    } finally {
      setSubmittingAssignment(false);
    }
  };

  const handleSendAiQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    const userText = aiPrompt.trim();
    setAiMessages((prev) => [...prev, { sender: 'user', text: userText }]);
    setAiPrompt('');
    setAiLoading(true);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userText,
          contextCode: code,
          subjectName: subjects.find((s) => s.id === selectedSubjectId)?.name,
        }),
      });
      const data = await res.json();
      setAiMessages((prev) => [...prev, { sender: 'ai', text: data.response }]);
    } catch {
      setAiMessages((prev) => [
        ...prev,
        { sender: 'ai', text: 'Unable to contact AI service at the moment.' },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-500 flex flex-col items-center justify-center gap-3 text-xs font-medium">
        <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <span>Loading Student Portal...</span>
      </div>
    );
  }

  const activeSessions = sessions.filter((s) => s.status === 'ACTIVE');
  const scheduledSessions = sessions.filter((s) => s.status === 'SCHEDULED');

  // DEDICATED FULLSCREEN LEETCODE-STYLE IDE WORKSPACE
  if (selectedExperiment) {
    const currentLevelIdx = questions.findIndex((q) => q.id === activeQuestion?.id);
    const isCurrentUnlocked = currentLevelIdx <= 0 || (currentLevelIdx > 0 && passedQuestions.has(questions[currentLevelIdx - 1]?.id));
    const nextQuestion = currentLevelIdx >= 0 && currentLevelIdx + 1 < questions.length ? questions[currentLevelIdx + 1] : null;
    const passedCount = questions.filter((q) => passedQuestions.has(q.id)).length;

    return (
      <div className="fixed inset-0 w-screen h-screen bg-[#0b0f19] text-slate-100 flex flex-col z-50 overflow-hidden font-sans">
        {/* Anti-cheat tab switch warning banner */}
        {showTabSwitchWarning && !isExamLocked && (
          <div className={`px-4 py-2 flex items-center justify-between text-xs font-bold shrink-0 shadow-lg z-50 transition-all ${
            tabSwitchCount < 2 ? 'bg-amber-400 text-slate-950 animate-pulse' : 'bg-rose-500 text-white animate-bounce'
          }`}>
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                {tabSwitchCount < 2 ? (
                  <>⚠️ Live Lab Tab Switch Warning ({tabSwitchCount}/{MAX_TAB_SWITCHES}): Focus loss detected. You have {MAX_TAB_SWITCHES - tabSwitchCount} switch(es) remaining before workspace lock.</>
                ) : (
                  <>🚨 Critical Final Warning ({tabSwitchCount}/{MAX_TAB_SWITCHES}): Only {MAX_TAB_SWITCHES - tabSwitchCount} switch left! Reaching {MAX_TAB_SWITCHES} will lock your workspace.</>
                )}
              </span>
            </div>
            <button
              onClick={() => setShowTabSwitchWarning(false)}
              className="px-3 py-1 bg-slate-950 text-white rounded-lg text-[11px] font-semibold hover:bg-black transition-colors cursor-pointer"
            >
              I Understand
            </button>
          </div>
        )}

        {/* EXAM LOCKED MODAL OVERLAY */}
        {isExamLocked && (
          <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-md z-[100] flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-200">
            <div className="max-w-md w-full bg-slate-900 border border-rose-500/50 rounded-2xl p-6 sm:p-8 shadow-2xl flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-500/30 text-rose-400 flex items-center justify-center mb-4 shadow-lg shadow-rose-500/20 animate-pulse">
                <Lock className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Live Lab Workspace Locked</h2>
              <p className="text-xs sm:text-sm text-slate-300 mb-4 leading-relaxed">
                You exceeded the maximum limit of <strong className="text-rose-400 font-bold">{MAX_TAB_SWITCHES} tab switches</strong> during this live lab evaluation session.
              </p>
              <div className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 mb-4 text-xs text-slate-300 space-y-2 font-mono text-left">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Recorded Violations:</span>
                  <span className="font-bold text-rose-400 px-2 py-0.5 bg-rose-500/10 rounded">{tabSwitchCount} / {MAX_TAB_SWITCHES} (Exceeded)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Faculty Alert:</span>
                  <span className="font-bold text-amber-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping inline-block" />
                    Notification Sent to Invigilator
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Real-Time Unlock Listener:</span>
                  <span className="text-emerald-400 font-bold">Actively Listening...</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mb-6 leading-relaxed">
                Please ask your faculty invigilator to authorize your continuation. Once authorized from the faculty dashboard, this workspace will unlock automatically.
              </p>
              <button
                onClick={() => {
                  if (isFullScreen && document.fullscreenElement) {
                    document.exitFullscreen?.().catch(() => {});
                  }
                  setSelectedExperiment(null);
                  setActiveSessionInfo(null);
                  setExecResult(null);
                  setShowTabSwitchWarning(false);
                }}
                className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Exit to Dashboard
              </button>
            </div>
          </div>
        )}

        {/* TOP LEETCODE BAR */}
        <header className="h-14 bg-[#111726] border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (isFullScreen && document.fullscreenElement) {
                  document.exitFullscreen?.().catch(() => {});
                }
                setSelectedExperiment(null);
                setActiveSessionInfo(null);
                setExecResult(null);
                setShowTabSwitchWarning(false);
              }}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
              title="Return to Student Dashboard"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Labs</span>
            </button>

            <div className="h-4 w-[1px] bg-slate-700 hidden sm:block" />

            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-mono text-[11px] font-bold rounded-md">
                Exp #{selectedExperiment.experimentNo}
              </span>
              <span className="font-bold text-xs sm:text-sm text-slate-100 truncate max-w-[200px] sm:max-w-[320px]">
                {selectedExperiment.title}
              </span>
            </div>
          </div>

          {/* Stepper pills */}
          <div className="hidden md:flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
            {questions.map((q, idx) => {
              const isUnlocked = idx <= 0 || passedQuestions.has(questions[idx - 1]?.id);
              const isPassed = passedQuestions.has(q.id);
              const isActive = q.id === activeQuestion?.id;

              return (
                <button
                  key={q.id}
                  disabled={!isUnlocked}
                  onClick={() => {
                    setActiveQuestion(q);
                    setExecResult(null);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white font-bold shadow-xs'
                      : isPassed
                      ? 'bg-emerald-950/60 border border-emerald-700/60 text-emerald-300'
                      : isUnlocked
                      ? 'text-slate-300 hover:bg-slate-800'
                      : 'text-slate-600 opacity-50 cursor-not-allowed'
                  }`}
                >
                  {isPassed ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : !isUnlocked ? <Lock className="w-3 h-3" /> : null}
                  <span>L{idx + 1}</span>
                </button>
              );
            })}
          </div>

          {/* Actions & Fullscreen */}
          <div className="flex items-center gap-2.5">
            {/* Anti-cheat tab switch live badge (only in ACTIVE live labs) */}
            {activeSessionInfo?.status === 'ACTIVE' ? (
              <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold border ${
                tabSwitchCount === 0
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : tabSwitchCount < 2
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                  : 'bg-rose-500/20 border-rose-500/40 text-rose-400 animate-pulse'
              }`}>
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Live Proctored • Tabs: {tabSwitchCount}/{MAX_TAB_SWITCHES}</span>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium border bg-slate-800/70 border-slate-700 text-slate-400">
                <span>Practice Mode (Unproctored)</span>
              </div>
            )}

            <select
              value={selectedLanguage}
              onChange={(e) => {
                const newLang = e.target.value;
                setSelectedLanguage(newLang);
                if (DEFAULT_CODE_TEMPLATES[newLang]) {
                  setCode(DEFAULT_CODE_TEMPLATES[newLang]);
                }
              }}
              disabled={isExamLocked}
              className="px-3 py-1.5 bg-slate-800 border border-slate-700 text-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:opacity-50"
            >
              <option value="python">Python 3</option>
              <option value="c">C (GCC)</option>
              <option value="cpp">C++ (G++)</option>
              <option value="java">Java 17</option>
            </select>

            <button
              onClick={handleRunCode}
              disabled={executing || !isCurrentUnlocked || isExamLocked}
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              {executing ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Testing...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Run Code</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleFullScreen}
              className={`p-1.5 sm:px-3 sm:py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                isFullScreen
                  ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
              }`}
              title="Toggle Fullscreen"
            >
              {isFullScreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isFullScreen ? 'Exit Fullscreen' : 'Full Screen'}</span>
            </button>
          </div>
        </header>

        {/* 2-COLUMN SPLIT PANE */}
        <div className="flex-1 h-[calc(100vh-3.5rem)] flex flex-col lg:flex-row overflow-hidden p-2 gap-2 bg-[#080c14]">
          {/* LEFT: Problem description & Samples */}
          <div className="w-full lg:w-[45%] h-full flex flex-col bg-[#0e1422] border border-slate-800 rounded-xl overflow-hidden shadow-2xs">
            <div className="p-4 border-b border-slate-800/80 flex items-center justify-between shrink-0 bg-slate-900/50">
              <div className="space-y-0.5">
                <span className="text-[11px] font-mono text-indigo-400 font-semibold uppercase tracking-wider">
                  Level {currentLevelIdx + 1} of {questions.length} • {activeQuestion?.difficulty || 'MEDIUM'}
                </span>
                <h2 className="text-sm sm:text-base font-bold text-white">{activeQuestion?.title || 'Problem Description'}</h2>
              </div>
              <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold rounded-lg font-mono">
                {activeQuestion?.marks || 10} Marks
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs text-slate-300 leading-relaxed dark-scroll">
              <div className="whitespace-pre-wrap">{activeQuestion?.description}</div>

              {activeQuestion?.testCases && activeQuestion.testCases.filter((tc: any) => !tc.isHidden).length > 0 && (
                <div className="space-y-3 pt-3 border-t border-slate-800">
                  <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5 uppercase tracking-wider">
                    <Terminal className="w-3.5 h-3.5 text-indigo-400" /> Example Test Cases
                  </h4>
                  <div className="space-y-3">
                    {activeQuestion.testCases
                      .filter((tc: any) => !tc.isHidden)
                      .map((tc: any, idx: number) => (
                        <div key={idx} className="bg-slate-950/70 border border-slate-800/90 rounded-xl p-3.5 font-mono text-xs space-y-1.5">
                          <div className="text-slate-500 font-bold text-[10px] uppercase tracking-wider">Sample #{idx + 1}</div>
                          <div><span className="text-slate-400">Input: </span><span className="text-slate-200">{tc.input}</span></div>
                          <div><span className="text-slate-400">Expected: </span><span className="text-emerald-400 font-bold">{tc.expectedOutput}</span></div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Editor & Console Drawer */}
          <div className="w-full lg:w-[55%] h-full flex flex-col bg-[#0e1422] border border-slate-800 rounded-xl overflow-hidden shadow-2xs">
            {/* Anti-cheat banner */}
            {showPasteWarning && (
              <div className="p-2.5 bg-rose-500/10 border-b border-rose-500/30 text-xs text-rose-300 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>External clipboard pasting is disabled in Exam Mode to ensure work integrity. (Blocked: {pasteAttempts})</span>
                </div>
                <button onClick={() => setShowPasteWarning(false)} className="text-rose-400 font-bold ml-2 text-sm cursor-pointer">&times;</button>
              </div>
            )}

            {/* Editor textarea */}
            <div className="flex-1 bg-[#090d16] p-2 overflow-hidden flex flex-col">
              <textarea
                value={code}
                disabled={!isCurrentUnlocked || isExamLocked}
                onPaste={handlePasteInEditor}
                onChange={(e) => setCode(e.target.value)}
                placeholder={isExamLocked ? "Workspace locked due to academic integrity violation (tab switch limit exceeded)." : "Write your solution here..."}
                spellCheck={false}
                className="flex-1 w-full p-4 bg-transparent text-slate-100 font-mono text-xs leading-relaxed focus:outline-none resize-none selection:bg-indigo-600 selection:text-white dark-scroll disabled:opacity-40"
              />
            </div>

            {/* BOTTOM CONSOLE DRAWER */}
            <div className="h-60 bg-[#0d121f] border-t border-slate-800 flex flex-col shrink-0">
              <div className="h-9 px-4 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between text-xs shrink-0">
                <div className="flex items-center gap-2 font-bold text-slate-300">
                  <Code2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Execution Output & Test Suite</span>
                </div>

                {execResult && (
                  <div className="flex items-center gap-3 text-[11px] font-mono">
                    <span className={`px-2 py-0.5 rounded font-bold ${
                      execResult.status === 'PASSED'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}>
                      {execResult.status}
                    </span>
                    <span className="text-slate-400">⏱️ {execResult.executionTime}ms</span>
                    <span className="text-slate-400">💾 {execResult.memoryUsed}MB</span>
                    <span className="text-slate-200 font-bold">Score: {execResult.score}/{activeQuestion?.marks || 10}</span>
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono text-xs dark-scroll">
                {execError ? (
                  <div className="p-3 bg-rose-950/40 border border-rose-700/60 rounded-lg text-rose-300 text-xs space-y-1">
                    <div className="font-bold flex items-center gap-1.5 text-rose-400">
                      <AlertTriangle className="w-4 h-4" /> Execution Request Error
                    </div>
                    <div className="whitespace-pre-wrap">{execError}</div>
                  </div>
                ) : !execResult ? (
                  <div className="py-12 text-center text-slate-500 text-xs">
                    Ready to test. Click <strong className="text-emerald-400">&quot;Run Code&quot;</strong> above to evaluate test cases.
                  </div>
                ) : (
                  <>
                    {execResult.errorMessage && (
                      <div className="p-3 bg-rose-950/40 border border-rose-800/60 rounded-lg text-rose-300 text-[11px] space-y-1">
                        <div className="font-bold text-rose-400 uppercase tracking-wider text-[10px]">
                          {execResult.status === 'COMPILATION_ERROR' ? 'Compiler Error Output' : 'Runtime Error Output'}
                        </div>
                        <pre className="whitespace-pre-wrap break-words text-rose-200">{execResult.errorMessage}</pre>
                      </div>
                    )}

                    {execResult.consoleOutput !== undefined && (
                      <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-lg text-slate-200 text-[11px] space-y-1">
                        <div className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Program Output (stdout)</div>
                        <pre className="whitespace-pre-wrap break-words text-emerald-300">{execResult.consoleOutput}</pre>
                      </div>
                    )}
                    {execResult.status === 'PASSED' && (
                      <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-2 text-emerald-400 font-bold">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Level {currentLevelIdx + 1} Cleared! All test cases passed.</span>
                        </div>
                        {nextQuestion && (
                          <button
                            onClick={() => handleProceedToNextLevel(nextQuestion)}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <span>Proceed to Level {currentLevelIdx + 2}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}

                    {execResult.testResults && execResult.testResults.length > 0 && (
                      <div className="space-y-2">
                        {execResult.testResults.map((tc: any, i: number) => (
                          <div
                            key={i}
                            className={`p-3 rounded-lg border text-xs font-mono ${
                              tc.passed
                                ? 'bg-emerald-950/20 border-emerald-800/40 text-emerald-300'
                                : 'bg-rose-950/20 border-rose-800/40 text-rose-300'
                            }`}
                          >
                            <div className="flex items-center justify-between font-bold mb-1">
                              <span>Test Case #{i + 1} {tc.isHidden ? '(Hidden Academic)' : '(Public)'}</span>
                              <span>{tc.passed ? '✓ PASSED' : '✗ FAILED'}</span>
                            </div>
                            {!tc.isHidden && !tc.passed && (
                              <div className="space-y-0.5 text-[11px] pt-1 text-slate-300">
                                <div>Input: <span className="text-slate-100">{tc.input}</span></div>
                                <div>Expected: <span className="text-emerald-400">{tc.expectedOutput || tc.expected}</span></div>
                                <div>Actual: <span className="text-rose-400">{tc.actualOutput || tc.actual || '(No output)'}</span></div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {execResult.aiSuggestions && (
                      <div className="p-3 bg-indigo-950/30 border border-indigo-800/50 rounded-lg text-xs text-indigo-300 space-y-1">
                        <div className="font-bold flex items-center gap-1.5 text-indigo-400">
                          <Sparkles className="w-3.5 h-3.5" /> Academic AI Tutor Hint
                        </div>
                        <MarkdownRenderer content={execResult.aiSuggestions} />
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // STANDARD STUDENT DASHBOARD
  return (
    <SidebarLayout 
      user={user} 
      tabs={studentTabs}
      activeTab={activeTab}
      onTabChange={(id) => {
        setSelectedExperiment(null);
        setActiveTab(id as any);
      }}
    >
      <div className="space-y-8">
        {/* Student Academic Header */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 border border-indigo-200/80 rounded-full text-indigo-700 text-xs font-semibold">
                <GraduationCap className="w-3.5 h-3.5" /> Student Academic Workspace
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {user.name}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pt-0.5">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-mono text-slate-700 font-semibold">
                  Roll No: {user.rollNo || '—'}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
                  {user.batch ? `${user.batch.name} (${user.batch.division?.name || 'No Division'})` : 'Unallocated Batch'}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
                  {user.department?.name || user.department?.code || 'CSE'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-slate-500 font-medium">Active Labs:</span>
                <strong className="text-emerald-700 font-bold">{activeSessions.length} Live</strong>
              </div>
              <div className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                <span className="text-slate-500 font-medium">Scheduled:</span>
                <strong className="text-indigo-700 font-bold">{scheduledSessions.length} Upcoming</strong>
              </div>
            </div>
          </div>
        </div>

        {/* TAB 1: PRACTICAL LAB SESSIONS */}
        {activeTab === 'sessions' && !selectedExperiment && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600" /> Practical Lab Sessions
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Live evaluation sessions and scheduled laboratories.</p>
            </div>

            <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3.5 px-5">Subject</th>
                    <th className="py-3.5 px-5">Experiment</th>
                    <th className="py-3.5 px-5">Faculty</th>
                    <th className="py-3.5 px-5">Time Window</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sessions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400 italic">
                        No practical lab sessions scheduled yet.
                      </td>
                    </tr>
                  ) : (
                    sessions.map((sess) => (
                      <tr key={sess.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-5 font-semibold text-slate-900">{sess.subject?.name}</td>
                        <td className="py-3.5 px-5 text-slate-800">{sess.experiment?.title || 'Experiment'}</td>
                        <td className="py-3.5 px-5 text-slate-600">{sess.faculty?.name || 'Faculty in Charge'}</td>
                        <td className="py-3.5 px-5 font-mono text-[11px] text-slate-500">
                          {new Date(sess.startTime).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-3.5 px-5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                              sess.status === 'ACTIVE'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : sess.status === 'COMPLETED'
                                ? 'bg-slate-100 text-slate-600 border-slate-200'
                                : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            }`}
                          >
                            {sess.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <button
                            onClick={() => handleEnterLabSession(sess)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all shadow-xs flex items-center gap-1.5 ml-auto cursor-pointer ${
                              sess.status === 'ACTIVE'
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                : 'bg-slate-900 hover:bg-slate-800 text-white'
                            }`}
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>{sess.status === 'ACTIVE' ? 'Enter Live Lab' : 'Open Workspace'}</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: COURSE EXPERIMENTS */}
        {activeTab === 'experiments' && !selectedExperiment && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-600" /> Syllabus Experiments Catalog
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Select an experiment to practice and solve graded questions.</p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 font-medium">Subject:</span>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => {
                    setSelectedSubjectId(e.target.value);
                    fetchSubjectExperiments(e.target.value);
                  }}
                  className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:ring-2 focus:ring-indigo-500/20 shadow-2xs"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {experiments.length === 0 ? (
                <div className="col-span-2 p-12 text-center bg-white border border-slate-200/90 rounded-2xl text-slate-400 text-xs">
                  No experiments found for this subject.
                </div>
              ) : (
                experiments.map((exp) => (
                  <div key={exp.id} className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 hover:border-slate-300 hover:shadow-md transition-all shadow-2xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200/80 flex items-center justify-center text-indigo-700 font-bold text-xs font-mono">
                          #{exp.experimentNo}
                        </span>
                        <h3 className="text-sm sm:text-base font-bold text-slate-900">Experiment {exp.experimentNo}</h3>
                      </div>
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-[11px] font-semibold">
                        Practical #{exp.experimentNo}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 italic">
                      Click &quot;Open Practical&quot; to review the complete examination problem statement, specifications, and test cases.
                    </p>

                    <div className="pt-2 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500 font-medium">
                        {exp.questions?.length || 1} Problem Challenge
                      </span>
                      <button
                        onClick={() => handleOpenExperimentWorkspace(exp)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Open Practical</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: TIMETABLE SCHEDULE */}
        {activeTab === 'timetable' && (
          <div className="space-y-6">
            <TimetableMonthView slots={timetableSlots} userName={user?.name || 'Student'} />
          </div>
        )}

        {/* TAB 4: ASSIGNMENTS */}
        {activeTab === 'assignments' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-600" /> Course Assignments
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Submit homework, practical project files, and write-ups.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {assignments.length === 0 ? (
                <div className="col-span-2 p-12 text-center bg-white border border-slate-200/90 rounded-2xl text-slate-400 text-xs">
                  No assignments posted yet for your batch.
                </div>
              ) : (
                assignments.map((asg) => (
                  <div key={asg.id} className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-2xs hover:shadow-md transition-all">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">{asg.title}</h3>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
                        {asg.maxMarks} Marks
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{asg.description}</p>

                    <div className="pt-2 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 font-medium">
                        Due: {new Date(asg.deadline).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <button
                        onClick={() => setSelectedAssignment(asg)}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
                      >
                        Submit Solution
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 5: AI ACADEMIC ASSISTANT */}
        {activeTab === 'ai' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" /> DOCS AI Academic Tutor
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Interactive code explanation, hint suggestions, and logic debugging.</p>
            </div>

            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 space-y-4 shadow-2xs">
              <div className="h-80 overflow-y-auto space-y-3 p-4 bg-slate-50/70 border border-slate-200/80 rounded-2xl">
                {aiMessages.map((m, i) => (
                  <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-lg p-3.5 rounded-2xl text-xs leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-slate-200/90 text-slate-800 shadow-2xs'
                    }`}>
                      <MarkdownRenderer content={m.text} isUser={m.sender === 'user'} />
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendAiQuestion} className="flex gap-2.5">
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="Ask DOCS AI for coding hints or algorithm explanations..."
                  className="flex-1 px-4 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                />
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs cursor-pointer disabled:opacity-50 transition-all shadow-xs"
                >
                  {aiLoading ? 'Thinking...' : 'Send'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB: MY LAB ATTENDANCE (SUBJECT-WISE) */}
        {activeTab === 'attendance' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  <CalendarCheck className="w-5 h-5 text-indigo-600" /> My Lab Attendance
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Track your practical lab attendance subject-wise and monitor your exam eligibility status.
                </p>
              </div>
              <button
                onClick={fetchStudentAttendance}
                disabled={loadingAttendance}
                className="px-3.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors self-start sm:self-auto disabled:opacity-50"
                title="Refresh attendance records"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${loadingAttendance ? 'animate-spin' : ''}`} />
                <span>{loadingAttendance ? 'Refreshing...' : 'Refresh Attendance'}</span>
              </button>
            </div>

            {/* Overall Attendance Summary Banner */}
            {loadingAttendance && !attendanceData ? (
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-2xs space-y-4 animate-pulse">
                <div className="h-3 bg-slate-200 rounded w-48" />
                <div className="flex items-baseline gap-4">
                  <div className="h-10 bg-slate-200 rounded w-28" />
                  <div className="h-6 bg-slate-200 rounded-full w-40" />
                </div>
                <div className="h-3 bg-slate-100 rounded w-3/4" />
              </div>
            ) : (() => {
              const totalConductedLabs = attendanceData?.totalConductedLabs ?? (
                attendanceData?.subjects?.reduce((acc: number, s: any) => acc + (s.totalLabs || 0), 0) || 0
              );
              const hasConductedLabs = totalConductedLabs > 0;
              const overallPct = attendanceData?.overallPercentage || 0;
              const isEligible = overallPct >= 75;

              return (
                <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div className="space-y-2">
                      <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        Cumulative Attendance Standing
                      </div>
                      <div className="flex items-baseline gap-3">
                        {!hasConductedLabs ? (
                          <>
                            <span className="text-4xl font-extrabold tracking-tight text-slate-400">
                              0%
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs font-bold border bg-slate-100 text-slate-700 border-slate-200">
                              No Labs Conducted Yet
                            </span>
                          </>
                        ) : (
                          <>
                            <span className={`text-4xl font-extrabold tracking-tight ${
                              isEligible ? 'text-emerald-600' : 'text-rose-600'
                            }`}>
                              {overallPct}%
                            </span>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                              isEligible
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}>
                              {isEligible ? 'Eligible for End-Sem Practical Exam' : 'Short Attendance Warning (<75%)'}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 max-w-xl">
                        {!hasConductedLabs
                          ? 'No practical laboratory sessions have been conducted for your cohort yet. Attendance will be calculated once live sessions commence.'
                          : isEligible
                          ? 'You meet the mandatory 75% practical lab attendance requirement across your enrolled semester courses.'
                          : 'Your cumulative attendance is currently below the mandatory 75% threshold. Please attend upcoming practical sessions to regain exam eligibility.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3 min-w-[300px]">
                      <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-center">
                        <div className="text-[10px] text-slate-400 font-semibold uppercase">Enrolled Labs</div>
                        <div className="text-xl font-bold text-slate-900 mt-0.5">
                          {attendanceData?.subjects?.length || 0}
                        </div>
                      </div>
                      <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-center">
                        <div className="text-[10px] text-slate-400 font-semibold uppercase">Labs Conducted</div>
                        <div className="text-xl font-bold text-slate-900 mt-0.5">
                          {totalConductedLabs}
                        </div>
                      </div>
                      <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-center">
                        <div className="text-[10px] text-slate-400 font-semibold uppercase">Min Criteria</div>
                        <div className="text-xl font-bold text-slate-900 mt-0.5">75%</div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Subject-Wise Cards */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Enrolled Course Breakdowns</h3>

              {(!attendanceData?.subjects || attendanceData.subjects.length === 0) ? (
                <div className="p-12 text-center bg-white border border-slate-200/90 rounded-2xl text-slate-400 text-xs">
                  {loadingAttendance ? 'Loading attendance records...' : 'No enrolled courses found for your allocated batch.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {attendanceData.subjects.map((subj: any) => (
                    <div
                      key={subj.id}
                      className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-2xs hover:shadow-md transition-all"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-mono font-bold rounded-lg">
                              {subj.code}
                            </span>
                            {subj.semesterName && (
                              <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                                {subj.semesterName}
                              </span>
                            )}
                          </div>
                          <h4 className="text-base font-bold text-slate-900 mt-2">{subj.name}</h4>
                          <div className="text-xs text-slate-500 mt-0.5">Instructor: {subj.facultyName || 'Department Faculty'}</div>
                        </div>

                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border shrink-0 ${
                            subj.totalLabs === 0
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : subj.isEligible
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {subj.totalLabs === 0 ? 'No Labs Yet' : subj.isEligible ? 'Eligible' : 'Below 75%'}
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div className="space-y-1.5 pt-2 border-t border-slate-100">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-500 font-medium">Attended Labs:</span>
                          <span className="font-bold text-slate-900">
                            {subj.totalLabs === 0 ? (
                              <span className="text-slate-400 font-normal">0 / 0 (No Labs Yet)</span>
                            ) : (
                              `${subj.attendedLabs} / ${subj.totalLabs} (${subj.percentage}%)`
                            )}
                          </span>
                        </div>
                        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/80">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              subj.totalLabs === 0
                                ? 'bg-slate-200'
                                : subj.percentage >= 75
                                ? 'bg-emerald-500'
                                : subj.percentage >= 60
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                            style={{ width: subj.totalLabs === 0 ? '0%' : `${Math.min(100, subj.percentage)}%` }}
                          />
                        </div>
                      </div>

                      {/* Session history preview */}
                      <div className="pt-2">
                        <div className="text-[11px] font-semibold text-slate-700 mb-2">Conducted Session History:</div>
                        {(!subj.sessions || subj.sessions.length === 0) ? (
                          <div className="text-[11px] text-slate-400 italic">No lab sessions conducted yet.</div>
                        ) : (
                          <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1 text-[11px]">
                            {subj.sessions.map((sess: any, sIdx: number) => (
                              <div
                                key={sIdx}
                                className="p-2 bg-slate-50 border border-slate-200/60 rounded-xl flex items-center justify-between"
                              >
                                <div>
                                  <div className="font-medium text-slate-800">{sess.experimentTitle}</div>
                                  <div className="text-[10px] text-slate-400">
                                    {new Date(sess.date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                  </div>
                                </div>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                    sess.status === 'PRESENT'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-rose-100 text-rose-800'
                                  }`}
                                >
                                  {sess.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: STUDENT PROFILE */}
        {activeTab === 'profile' && (
          <div className="space-y-6 max-w-4xl">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <User className="w-5 h-5 text-indigo-600" /> Student Profile & Identity
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                View your registered enrollment details, academic batch, and manage your account security credentials.
              </p>
            </div>

            {/* Student ID Card */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-bold text-2xl flex items-center justify-center shadow-md">
                    {user?.name ? user.name[0].toUpperCase() : 'S'}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{profileData?.user?.name || user?.name}</h3>
                    <div className="text-xs text-slate-500 mt-0.5">{profileData?.user?.email || user?.email}</div>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full text-[10px] font-bold">
                        STUDENT
                      </span>
                      {profileData?.user?.rollNo && (
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-800 border border-slate-200 rounded-md text-[10px] font-mono font-bold">
                          ROLL: {profileData.user.rollNo}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-center w-full sm:w-auto">
                  <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl min-w-[90px]">
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">Attempts</div>
                    <div className="text-base font-bold text-slate-900 mt-0.5">{profileData?.stats?.totalAttempts || 0}</div>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl min-w-[90px]">
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">Labs Attended</div>
                    <div className="text-base font-bold text-emerald-600 mt-0.5">{profileData?.stats?.attendedSessions || 0}</div>
                  </div>
                </div>
              </div>

              {/* Enrollment Hierarchy Information */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-4 bg-slate-50 border border-slate-200/70 rounded-2xl space-y-1">
                  <div className="text-slate-400 font-semibold uppercase text-[10px]">Department</div>
                  <div className="font-bold text-slate-900 text-sm">
                    {profileData?.user?.department?.name || 'Computer Science & Engineering'}
                  </div>
                  <div className="text-slate-500 text-[11px]">
                    Code: {profileData?.user?.department?.code || 'CSE'}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200/70 rounded-2xl space-y-1">
                  <div className="text-slate-400 font-semibold uppercase text-[10px]">Academic Year & Class</div>
                  <div className="font-bold text-slate-900 text-sm">
                    {profileData?.user?.batch?.division?.studyYear || user?.batch?.division?.studyYear?.name || '—'}
                  </div>
                  <div className="text-slate-500 text-[11px]">
                    {profileData?.user?.batch?.division?.semester || user?.batch?.division?.semester?.name || '—'}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200/70 rounded-2xl space-y-1">
                  <div className="text-slate-400 font-semibold uppercase text-[10px]">Division & Batch</div>
                  <div className="font-bold text-slate-900 text-sm">
                    {profileData?.user?.batch ? (
                      `${profileData.user.batch.division?.name ? `${profileData.user.batch.division.name} • ` : ''}${profileData.user.batch.name}`
                    ) : user?.batch ? (
                      `${user.batch.division?.name ? `${user.batch.division.name} • ` : ''}${user.batch.name}`
                    ) : (
                      'Unallocated'
                    )}
                  </div>
                  <div className="text-slate-500 text-[11px]">Assigned Lab Cohort</div>
                </div>
              </div>

              {/* Security & Password Change */}
              <form onSubmit={handleUpdateStudentProfile} className="space-y-4 pt-4 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-indigo-600" /> Account Security & Password
                </h4>

                {profileMsg && (
                  <div
                    className={`p-3 rounded-xl border text-xs ${
                      profileMsg.success
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-800'
                    }`}
                  >
                    {profileMsg.text}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium text-xs">Display Name</label>
                    <input
                      type="text"
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-medium text-xs">Roll Number</label>
                    <input
                      type="text"
                      disabled
                      value={profileData?.user?.rollNo || user?.rollNo || 'N/A'}
                      className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-500 cursor-not-allowed font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium text-xs">Current Password</label>
                    <input
                      type="password"
                      placeholder="Current password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-medium text-xs">New Password</label>
                    <input
                      type="password"
                      placeholder="Min 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-medium text-xs">Confirm New Password</label>
                    <input
                      type="password"
                      placeholder="Repeat new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-3">
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-2 cursor-pointer"
                  >
                    {profileSaving ? 'Saving Changes...' : 'Update Password & Profile'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ASSIGNMENT SUBMISSION MODAL */}
        {selectedAssignment && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
                Submit Solution: {selectedAssignment.title}
              </h3>
              <form onSubmit={handleSubmitAssignment} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Text Solution / Notes</label>
                  <textarea
                    rows={3}
                    value={textSolution}
                    onChange={(e) => setTextSolution(e.target.value)}
                    placeholder="Paste solution notes or remarks..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Attach File (PDF, PNG, ZIP)</label>
                  <input
                    type="file"
                    onChange={(e) => setSubmissionFile(e.target.files ? e.target.files[0] : null)}
                    className="w-full text-slate-600 text-xs"
                  />
                </div>

                {assignmentMessage && (
                  <div className="p-3 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-xl text-center font-medium">
                    {assignmentMessage}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedAssignment(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingAssignment}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50 shadow-xs"
                  >
                    {submittingAssignment ? 'Submitting...' : 'Confirm Submission'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* EXECUTION RESULT POPUP */}
        {showResultPopup && execResult && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-8 max-w-md w-full space-y-5 shadow-2xl text-center">
              {execResult.status === 'PASSED' ? (
                <>
                  <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">Question Passed!</h3>
                  <p className="text-xs text-slate-500">
                    Excellent work! Your code successfully satisfied all test requirements.
                  </p>
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block mb-0.5">Execution Time</span>
                      <span className="text-base font-mono font-bold text-indigo-600">{execResult.executionTime}ms</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block mb-0.5">Memory Used</span>
                      <span className="text-base font-mono font-bold text-emerald-600">{execResult.memoryUsed}MB</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 bg-rose-50 border border-rose-200 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-2">
                    {execResult.status === 'COMPILATION_ERROR' ? <AlertTriangle className="w-7 h-7" /> : <XCircle className="w-7 h-7" />}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                    {execResult.status === 'COMPILATION_ERROR' ? 'Compilation Error' : 'Test Cases Incomplete'}
                  </h3>
                  
                  {execResult.aiSuggestions && (
                    <div className="bg-indigo-50/70 border border-indigo-200/80 p-3.5 rounded-xl text-left text-xs">
                      <div className="font-bold text-indigo-900 uppercase tracking-wider text-[10px] mb-1 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> AI Tutor Hint
                      </div>
                      <MarkdownRenderer content={execResult.aiSuggestions} />
                    </div>
                  )}
                </>
              )}

              <button
                onClick={() => setShowResultPopup(false)}
                className="w-full mt-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs cursor-pointer transition-colors"
              >
                {execResult.status === 'PASSED' ? 'Continue' : 'Back to Workspace'}
              </button>
            </div>
          </div>
        )}
      </div>
    </SidebarLayout>
  );
}
