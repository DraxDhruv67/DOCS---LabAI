'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import SidebarLayout from '@/components/SidebarLayout';
import TimetableMonthView from '@/components/TimetableMonthView';
import {
  BookOpen,
  Calendar,
  FileCode,
  Clock,
  Plus,
  Play,
  CheckCircle,
  FileText,
  AlertTriangle,
  Search,
  Users,
  Building2,
  CheckCheck,
  UserCheck,
  Download,
  Shield,
  Layers,
  StopCircle,
  Edit,
  Trash2,
  FileSpreadsheet,
  Upload,
  CalendarCheck,
  User,
  Lock,
  Unlock,
  Activity,
  ShieldAlert,
  CheckCircle2,
  TrendingUp,
  BarChart2,
  Code2,
  Cpu,
  Copy,
  Sparkles,
  Bot,
  ShieldCheck,
  Eye,
  X,
} from 'lucide-react';

export default function FacultyDashboard() { 
  const facultyTabs = [
    { id: 'overview', label: 'Overview', icon: Building2 },
    { id: 'experiments', label: 'Course Experiments', icon: FileCode },
    { id: 'sessions', label: 'Practical Lab Sessions', icon: Clock },
    { id: 'attendance', label: 'Student Attendance', icon: CalendarCheck },
    { id: 'assignments', label: 'Course Assignments', icon: FileText },
    { id: 'timetable', label: 'Timetable Schedule', icon: Calendar },
    { id: 'plagiarism', label: 'Plagiarism & AI Audit', icon: ShieldCheck },
    { id: 'profile', label: 'Faculty Profile', icon: User },
  ];

  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'experiments' | 'sessions' | 'attendance' | 'assignments' | 'plagiarism' | 'timetable' | 'profile'>('overview');

  // Data states
  const [subjects, setSubjects] = useState<any[]>([]);
  const [experiments, setExperiments] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [timetableSlots, setTimetableSlots] = useState<any[]>([]);

  const [plagiarismReport, setPlagiarismReport] = useState<any>(null);
  const [scanningPlagiarism, setScanningPlagiarism] = useState(false);

  // Selected subject for experiment management
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');

  // Modals
  const [showExpModal, setShowExpModal] = useState(false);
  const [editingExperiment, setEditingExperiment] = useState<any>(null);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<any>(null);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showQuestionImportModal, setShowQuestionImportModal] = useState(false);
  const [targetExpIdForImport, setTargetExpIdForImport] = useState('');
  const [targetExpTitleForImport, setTargetExpTitleForImport] = useState('');
  const [questionImportFile, setQuestionImportFile] = useState<File | null>(null);
  const [questionImporting, setQuestionImporting] = useState(false);
  const [questionImportFeedback, setQuestionImportFeedback] = useState<{ success?: boolean; message?: string } | null>(null);

  // Experiment form
  const [expNo, setExpNo] = useState('1');
  const [expTitle, setExpTitle] = useState('');
  const [expDesc, setExpDesc] = useState('');

  // Question form
  const [targetExpId, setTargetExpId] = useState('');
  const [qTitle, setQTitle] = useState('');
  const [qDesc, setQDesc] = useState('');
  const [qDiff, setQDiff] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM');
  const [qMarks, setQMarks] = useState('10');
  const [qLanguages, setQLanguages] = useState<string[]>(['python', 'cpp', 'c', 'java']);
  const [qTestCases, setQTestCases] = useState([{ input: '1.0 2.0 3.0', expectedOutput: '1.0 2.0 3.0', isHidden: false }]);

  // Session form
  const [sessSubjId, setSessSubjId] = useState('');
  const [sessExpId, setSessExpId] = useState('');
  const [sessBatchId, setSessBatchId] = useState('');
  const [sessStart, setSessStart] = useState('');
  const [sessEnd, setSessEnd] = useState('');

  // Assignment form
  const [asgSubjId, setAsgSubjId] = useState('');
  const [asgBatchId, setAsgBatchId] = useState('');
  const [asgTitle, setAsgTitle] = useState('');
  const [asgDesc, setAsgDesc] = useState('');
  const [asgDeadline, setAsgDeadline] = useState('');
  const [asgMaxMarks, setAsgMaxMarks] = useState('10.0');
  const [asgLatePenalty, setAsgLatePenalty] = useState('1.0');

  // Attendance & Live Roster states
  const [showRosterModal, setShowRosterModal] = useState(false);
  const [rosterSession, setRosterSession] = useState<any>(null);
  const [rosterViewTab, setRosterViewTab] = useState<'live' | 'all'>('live');
  const [unlockingStudentId, setUnlockingStudentId] = useState<string | null>(null);
  const [attendanceData, setAttendanceData] = useState<any>(null);
  const [attSelectedSubjId, setAttSelectedSubjId] = useState<string>('');
  const [attBatchFilter, setAttBatchFilter] = useState<string>('ALL');
  const [attSearch, setAttSearch] = useState<string>('');
  const [selectedStudentHistory, setSelectedStudentHistory] = useState<any>(null);

  // Student Code & AI Inspection Modal states
  const [selectedStudentCode, setSelectedStudentCode] = useState<any>(null);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [plagSubTab, setPlagSubTab] = useState<'ai' | 'peer'>('ai');
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [selectedPairCompare, setSelectedPairCompare] = useState<any>(null);

  // Profile states
  const [profileData, setProfileData] = useState<any>(null);
  const [profileName, setProfileName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profileMsg, setProfileMsg] = useState<{ success?: boolean; text: string } | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);

  const handleUnlockStudent = async (sessionId: string, studentId: string) => {
    setUnlockingStudentId(studentId);
    try {
      const res = await fetch('/api/faculty/sessions/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, studentId }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to unlock student');
        return;
      }
      if (user?.id) {
        const sRes = await fetch(`/api/faculty/sessions?facultyId=${user.id}`);
        const sData = await sRes.json();
        const list = sData.sessions || [];
        setSessions(list);
        setRosterSession(list.find((s: any) => s.id === sessionId) || null);
      }
    } catch (err) {
      console.error('Error unlocking student:', err);
    } finally {
      setUnlockingStudentId(null);
    }
  };

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        setUser(data.user);
        if (data.user) loadFacultyData(data.user.id);
      });
  }, []);

  // Live auto-polling for sessions (every 5s when sessions tab is active)
  useEffect(() => {
    if (activeTab === 'sessions' && user?.id) {
      const interval = setInterval(() => {
        fetch(`/api/faculty/sessions?facultyId=${user.id}`)
          .then((res) => res.json())
          .then((d) => {
            const list = d.sessions || [];
            setSessions(list);
            setRosterSession((curr: any) => {
              if (!curr) return curr;
              return list.find((s: any) => s.id === curr.id) || curr;
            });
          });
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [activeTab, user?.id]);

  // Load attendance when attendance tab is active
  useEffect(() => {
    if (activeTab === 'attendance') {
      fetchFacultyAttendance(attSelectedSubjId);
    }
  }, [activeTab, attSelectedSubjId]);

  // Load profile when profile tab is active
  useEffect(() => {
    if (activeTab === 'profile') {
      fetchProfile();
    }
  }, [activeTab]);

  const fetchFacultyAttendance = (subjId?: string) => {
    const url = subjId ? `/api/attendance?subjectId=${subjId}` : '/api/attendance';
    fetch(url)
      .then((res) => res.json())
      .then((d) => {
        if (d.role === 'FACULTY') {
          setAttendanceData(d);
          if (!attSelectedSubjId && d.activeSubjectId) {
            setAttSelectedSubjId(d.activeSubjectId);
          }
        }
      });
  };

  const fetchProfile = () => {
    fetch('/api/users/profile')
      .then((res) => res.json())
      .then((d) => {
        if (d.user) {
          setProfileData(d);
          setProfileName(d.user.name);
        }
      });
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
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
      fetchProfile();
    } catch (err: any) {
      setProfileMsg({ success: false, text: err.message || 'Error updating profile' });
    } finally {
      setProfileSaving(false);
    }
  };

  const loadFacultyData = (facultyId: string) => {
    fetch('/api/faculty/subjects')
      .then((res) => res.json())
      .then((d) => {
        const displaySubs = d.subjects || [];
        setSubjects(displaySubs);
        if (displaySubs.length > 0) {
          const initialSubjId = displaySubs[0].id;
          setSelectedSubjectId(initialSubjId);
          setSessSubjId(initialSubjId);
          setAsgSubjId(initialSubjId);
          fetchExperiments(initialSubjId);
        }
      });

    fetch(`/api/faculty/sessions?facultyId=${facultyId}`)
      .then((res) => res.json())
      .then((d) => setSessions(d.sessions || []));

    fetch('/api/faculty/assignments')
      .then((res) => res.json())
      .then((d) => setAssignments(d.assignments || []));

    fetch(`/api/admin/timetable?facultyId=${facultyId}`)
      .then((res) => res.json())
      .then((d) => setTimetableSlots(d.timetableSlots || []));
  };

  const fetchExperiments = (subjId: string) => {
    fetch(`/api/faculty/experiments?subjectId=${subjId}`)
      .then((res) => res.json())
      .then((d) => {
        const exps = d.experiments || [];
        setExperiments(exps);
        if (exps.length > 0) {
          setSessExpId(exps[0].id);
        }
      });
  };

  const openCreateExperiment = () => {
    setEditingExperiment(null);
    setExpNo('');
    setExpTitle('');
    setExpDesc('');
    setShowExpModal(true);
  };

  const openEditExperiment = (exp: any) => {
    setEditingExperiment(exp);
    setExpNo(exp.experimentNo.toString());
    setExpTitle(exp.title);
    setExpDesc(exp.description || '');
    setShowExpModal(true);
  };

  const handleDeleteExperiment = async (id: string) => {
    if (!confirm('Are you sure you want to delete this experiment?')) return;
    await fetch(`/api/faculty/experiments?id=${id}`, { method: 'DELETE' });
    const actualSubjId = selectedSubjectId || subjects[0]?.id;
    if (actualSubjId) fetchExperiments(actualSubjId);
  };

  const handleSaveExperiment = async (e: React.FormEvent) => {
    e.preventDefault();
    const actualSubjId = selectedSubjectId || subjects[0]?.id;
    if (!actualSubjId) return;

    const payload = {
      subjectId: actualSubjId,
      experimentNo: expNo,
      title: expTitle,
      description: expDesc,
    };

    if (editingExperiment) {
      await fetch('/api/faculty/experiments', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingExperiment.id, ...payload }),
      });
    } else {
      await fetch('/api/faculty/experiments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    setExpTitle('');
    setExpDesc('');
    setShowExpModal(false);
    fetchExperiments(actualSubjId);
  };

  const openCreateQuestion = (expId: string) => {
    setTargetExpId(expId);
    setEditingQuestion(null);
    setQTitle('');
    setQDesc('');
    setQDiff('MEDIUM');
    setQMarks('10');
    setQTestCases([{ input: '', expectedOutput: '', isHidden: false }]);
    setShowQuestionModal(true);
  };

  const openEditQuestion = (expId: string, q: any) => {
    setTargetExpId(expId);
    setEditingQuestion(q);
    setQTitle(q.title);
    setQDesc(q.description || '');
    setQDiff(q.difficulty);
    setQMarks(q.marks.toString());
    try {
      setQLanguages(JSON.parse(q.allowedLanguagesJson || '["python","cpp","c","java"]'));
    } catch {
      setQLanguages(['python', 'cpp', 'c', 'java']);
    }
    if (q.testCases && q.testCases.length > 0) {
      setQTestCases(q.testCases.map((tc: any) => ({
        input: tc.input || '',
        expectedOutput: tc.expectedOutput || '',
        isHidden: tc.isHidden || false,
      })));
    } else {
      setQTestCases([{ input: '', expectedOutput: '', isHidden: false }]);
    }
    setShowQuestionModal(true);
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!confirm('Are you sure you want to delete this question?')) return;
    await fetch(`/api/faculty/questions?id=${id}`, { method: 'DELETE' });
    const actualSubjId = selectedSubjectId || subjects[0]?.id;
    if (actualSubjId) fetchExperiments(actualSubjId);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      experimentId: targetExpId,
      title: qTitle,
      description: qDesc,
      difficulty: qDiff,
      marks: parseFloat(qMarks),
      allowedLanguages: qLanguages,
      testCases: qTestCases,
    };

    if (editingQuestion) {
      await fetch('/api/faculty/questions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingQuestion.id, ...payload }),
      });
    } else {
      await fetch('/api/faculty/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    setQTitle('');
    setQDesc('');
    setShowQuestionModal(false);
    const actualSubjId = selectedSubjectId || subjects[0]?.id;
    if (actualSubjId) fetchExperiments(actualSubjId);
  };

  const openQuestionImportModal = (expId: string, expTitleStr: string) => {
    setTargetExpIdForImport(expId);
    setTargetExpTitleForImport(expTitleStr);
    setQuestionImportFile(null);
    setQuestionImportFeedback(null);
    setShowQuestionImportModal(true);
  };

  const handleBulkImportQuestions = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionImportFile || !targetExpIdForImport) return;
    setQuestionImporting(true);
    setQuestionImportFeedback(null);

    try {
      const formData = new FormData();
      formData.append('file', questionImportFile);
      formData.append('experimentId', targetExpIdForImport);

      const res = await fetch('/api/faculty/questions/import', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Question import failed');
      }

      setQuestionImportFeedback({
        success: true,
        message: `Successfully imported ${data.importedCount} questions into Experiment!`,
      });
      setQuestionImportFile(null);
      const actualSubjId = selectedSubjectId || subjects[0]?.id;
      if (actualSubjId) fetchExperiments(actualSubjId);
    } catch (err: any) {
      setQuestionImportFeedback({
        success: false,
        message: err.message || 'Import error occurred',
      });
    } finally {
      setQuestionImporting(false);
    }
  };

  const handleScheduleSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const subId = sessSubjId || selectedSubjectId || subjects[0]?.id;
    const expId = sessExpId || experiments[0]?.id;
    const currentBatches = subjects.find(s => s.id === subId)?.allocatedBatches || [];
    const batchId = sessBatchId || currentBatches[0]?.id;

    const now = new Date();
    const startTime = sessStart ? new Date(sessStart).toISOString() : now.toISOString();
    const endTime = sessEnd ? new Date(sessEnd).toISOString() : new Date(now.getTime() + 2 * 3600 * 1000).toISOString();

    await fetch('/api/faculty/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subjectId: subId,
        experimentId: expId,
        batchId: batchId,
        startTime,
        endTime,
      }),
    });
    setShowSessionModal(false);
    if (user) loadFacultyData(user.id);
  };

  const handleStartLabSession = async (sessionId: string) => {
    await fetch('/api/faculty/sessions', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId,
        status: 'ACTIVE',
      }),
    });
    if (user) loadFacultyData(user.id);
  };

  const handleCloseLabSession = async (sessionId: string) => {
    await fetch('/api/faculty/sessions', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId,
        status: 'COMPLETED',
      }),
    });
    if (user) loadFacultyData(user.id);
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    const subId = asgSubjId || selectedSubjectId || subjects[0]?.id;
    const currentBatches = subjects.find(s => s.id === subId)?.allocatedBatches || [];
    const batchId = asgBatchId || currentBatches[0]?.id;

    await fetch('/api/faculty/assignments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subjectId: subId,
        batchId: batchId,
        title: asgTitle,
        description: asgDesc,
        deadline: asgDeadline || new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
        maxMarks: parseFloat(asgMaxMarks || '10.0'),
        latePenaltyPerDay: parseFloat(asgLatePenalty || '1.0'),
      }),
    });
    setAsgTitle('');
    setAsgDesc('');
    setShowAssignModal(false);
    if (user) loadFacultyData(user.id);
  };

  const handleCheckPlagiarism = async (sessionId: string) => {
    setScanningPlagiarism(true);
    const res = await fetch('/api/faculty/plagiarism', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    });
    const data = await res.json();
    setPlagiarismReport(data);
    setScanningPlagiarism(false);
    setActiveTab('plagiarism');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-500 flex flex-col items-center justify-center gap-3 text-xs font-medium">
        <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        <span>Loading Faculty Workspace...</span>
      </div>
    );
  }

  const currentSubject = subjects.find((s) => s.id === selectedSubjectId) || subjects[0];

  return (
    <SidebarLayout 
      user={user} 
      tabs={facultyTabs}
      activeTab={activeTab}
      onTabChange={setActiveTab as any}
    >
      <div className="space-y-8">
        {/* Professional Faculty Header */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200/80 rounded-full text-emerald-700 text-xs font-semibold">
                <UserCheck className="w-3.5 h-3.5" /> Faculty Portal & Laboratory Management
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {user.name}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pt-0.5">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-mono text-slate-700 font-semibold">
                  ID: {user.employeeId || 'FAC-101'}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
                  {user.department?.name || 'Computer Science & Engineering'}
                </span>
              </div>
            </div>

            {/* Header Action Buttons */}
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => {
                  setExpNo(String(experiments.length + 1));
                  setShowExpModal(true);
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-all shadow-xs flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Experiment
              </button>
              <button
                onClick={() => {
                  const now = new Date();
                  now.setMinutes(0, 0, 0);
                  const end = new Date(now.getTime() + 2 * 3600 * 1000);
                  const toLocalISO = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
                  setSessStart(toLocalISO(now));
                  setSessEnd(toLocalISO(end));
                  setShowSessionModal(true);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition-all shadow-xs flex items-center gap-2 cursor-pointer"
              >
                <Calendar className="w-4 h-4" /> Schedule Lab
              </button>
              <button
                onClick={() => setShowAssignModal(true)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-emerald-600" /> Create Assignment
              </button>
            </div>
          </div>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600" /> Assigned Courses & Allocated Batches
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Courses currently assigned under your teaching syllabus.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {subjects.map((subj) => (
                <div key={subj.id} className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-2xs hover:shadow-md transition-all">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="px-2.5 py-1 bg-slate-100 border border-slate-200 text-slate-800 text-xs font-mono font-bold rounded-lg">
                      {subj.code}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">{subj.department?.code}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{subj.name}</h3>

                  <div className="space-y-2 pt-1">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Allocated Batches:</span>
                    <div className="flex flex-wrap gap-2">
                      {(subj.facultyAllocations || []).map((fa: any) => (
                        <span key={fa.id} className="px-3 py-1 bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium rounded-lg">
                          {fa.batch?.name}{fa.batch?.division?.name ? ` (${fa.batch.division.name})` : ''}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={() => {
                        setSelectedSubjectId(subj.id);
                        fetchExperiments(subj.id);
                        setActiveTab('experiments');
                      }}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      Manage Experiments ({subj.experiments?.length || 0}) →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: COURSE EXPERIMENTS */}
        {activeTab === 'experiments' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  <FileCode className="w-5 h-5 text-indigo-600" /> Syllabus Experiments: {currentSubject?.name} ({currentSubject?.code})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Author problem statements, upload test harnesses, and configure difficulty levels.</p>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={selectedSubjectId}
                  onChange={(e) => {
                    setSelectedSubjectId(e.target.value);
                    fetchExperiments(e.target.value);
                  }}
                  className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium shadow-2xs focus:ring-2 focus:ring-indigo-500/20"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.code})
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => {
                    setExpNo(String(experiments.length + 1));
                    setShowExpModal(true);
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Experiment
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {experiments.length === 0 ? (
                <div className="p-12 text-center bg-white border border-slate-200/90 rounded-2xl text-slate-400 text-xs">
                  No experiments created yet for this course. Click "Add Experiment" to create one.
                </div>
              ) : (
                experiments.map((exp) => (
                  <div key={exp.id} className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-2xs hover:shadow-md transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200/80 flex items-center justify-center text-indigo-700 font-bold text-xs font-mono">
                          #{exp.experimentNo}
                        </span>
                        <h3 className="text-base font-bold text-slate-900">{exp.title}</h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditExperiment(exp)}
                          className="p-2 text-slate-400 hover:text-indigo-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors cursor-pointer"
                          title="Edit Experiment"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteExperiment(exp.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 bg-slate-50 hover:bg-rose-50 border border-slate-200 rounded-xl transition-colors cursor-pointer"
                          title="Delete Experiment"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => openQuestionImportModal(exp.id, exp.title)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ml-1"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> Import (.xlsx/.csv)
                        </button>
                        <button
                          onClick={() => openCreateQuestion(exp.id)}
                          className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/80 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer ml-1"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Question
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 italic">Practical Examination Challenge #{exp.experimentNo}</p>

                    {/* Question Sub-items */}
                    <div className="space-y-2 pt-2">
                      {(exp.questions || []).map((q: any) => (
                        <div key={q.id} className="p-3 bg-slate-50/70 border border-slate-200/80 rounded-xl flex items-center justify-between text-xs">
                          <div>
                            <div className="font-semibold text-slate-900">{q.title}</div>
                            <div className="text-[11px] text-slate-500 line-clamp-1">{q.description}</div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="px-2.5 py-0.5 bg-white border border-slate-200 text-slate-700 text-[10px] font-semibold rounded-md font-mono">
                              {q.difficulty} • {q.marks} Marks
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => openEditQuestion(exp.id, q)}
                                className="p-1.5 text-slate-400 hover:text-indigo-600 bg-white border border-slate-200 rounded-lg cursor-pointer"
                                title="Edit Question"
                              >
                                <Edit className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleDeleteQuestion(q.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 bg-white border border-slate-200 rounded-lg cursor-pointer"
                                title="Delete Question"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PRACTICAL LAB SESSIONS */}
        {activeTab === 'sessions' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-indigo-600" /> Scheduled & Active Practical Lab Sessions
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Control live sessions, launch assessments, and conduct plagiarism audits.</p>
              </div>

              <button
                onClick={() => {
                  const now = new Date();
                  now.setMinutes(0, 0, 0);
                  const end = new Date(now.getTime() + 2 * 3600 * 1000);
                  const toLocalISO = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
                  setSessStart(toLocalISO(now));
                  setSessEnd(toLocalISO(end));
                  setShowSessionModal(true);
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Schedule New Lab
              </button>
            </div>

            <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3.5 px-5">Subject</th>
                    <th className="py-3.5 px-5">Experiment</th>
                    <th className="py-3.5 px-5">Allocated Batch</th>
                    <th className="py-3.5 px-5">Time Window</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5 text-center">Live Attendance</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sessions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400 italic">
                        No lab sessions scheduled yet. Click "Schedule New Lab" to create one.
                      </td>
                    </tr>
                  ) : (
                    sessions.map((sess) => (
                      <tr key={sess.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-5 font-semibold text-slate-900">{sess.subject?.name}</td>
                        <td className="py-3.5 px-5 text-slate-800">{sess.experiment?.title || 'Experiment'}</td>
                        <td className="py-3.5 px-5">
                          <span className="px-2.5 py-0.5 bg-slate-100 border border-slate-200 rounded-lg text-slate-700 font-medium">
                            {sess.batch?.name || 'All Batches'}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-slate-500 font-mono text-[11px]">
                          {new Date(sess.startTime).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-3.5 px-5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                              sess.status === 'ACTIVE'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 animate-pulse'
                                : sess.status === 'COMPLETED'
                                ? 'bg-slate-100 text-slate-600 border-slate-200'
                                : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            }`}
                          >
                            {sess.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-center">
                          <button
                            onClick={() => {
                              setRosterSession(sess);
                              setShowRosterModal(true);
                            }}
                            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                              sess.status === 'ACTIVE'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 shadow-2xs'
                                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                            title="Click to view live attendees & appearance history log"
                          >
                            <span className="flex items-center gap-1.5 font-bold">
                              <span className={`w-2 h-2 rounded-full ${sess.status === 'ACTIVE' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                              <span>{sess.status === 'ACTIVE' ? `${sess.liveActiveCount || 0} Live Active` : 'Ended'}</span>
                            </span>
                            <span className="text-slate-400 font-normal">
                              ({sess.totalAppearedCount || sess._count?.sessionEntries || 0} Total Appeared)
                            </span>
                            {sess.lockedStudentsCount > 0 && (
                              <span className="px-2 py-0.5 bg-rose-500 text-white rounded-full text-[10px] font-bold shadow-xs animate-pulse">
                                {sess.lockedStudentsCount} Locked
                              </span>
                            )}
                          </button>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {sess.status !== 'ACTIVE' ? (
                              <button
                                onClick={() => handleStartLabSession(sess.id)}
                                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs transition-all shadow-xs cursor-pointer flex items-center gap-1"
                              >
                                <Play className="w-3 h-3 fill-current" /> Start Lab
                              </button>
                            ) : (
                              <button
                                onClick={() => handleCloseLabSession(sess.id)}
                                className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold rounded-xl text-xs transition-all cursor-pointer flex items-center gap-1"
                              >
                                <StopCircle className="w-3.5 h-3.5 text-rose-700" /> End Lab
                              </button>
                            )}
                            <button
                              onClick={() => handleCheckPlagiarism(sess.id)}
                              className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-1.5 shadow-2xs transition-all"
                              title="Run AI detection & pairwise plagiarism check on submissions"
                            >
                              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" /> Plag & AI Check
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: ASSIGNMENTS */}
        {activeTab === 'assignments' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-600" /> Course Assignments & Submissions
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Post write-ups, homework, and evaluate student work.</p>
              </div>
              <button
                onClick={() => setShowAssignModal(true)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Create Assignment
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {assignments.length === 0 ? (
                <div className="col-span-2 p-12 text-center bg-white border border-slate-200/90 rounded-2xl text-slate-400 text-xs">
                  No assignments created yet. Click "Create Assignment" to post one.
                </div>
              ) : (
                assignments.map((asg) => (
                  <div key={asg.id} className="col-span-2 bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-2xs hover:shadow-md transition-all">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">{asg.title}</h3>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Course: <strong className="text-slate-800">{asg.subject?.name}</strong> • 
                          Deadline: {new Date(asg.deadline).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold rounded-full font-mono">
                        Max Marks: {asg.maxMarks}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">{asg.description}</p>
                    
                    <div className="pt-2">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                        Student Submissions ({asg.submissions?.length || 0})
                      </h4>
                      {asg.submissions && asg.submissions.length > 0 ? (
                        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                          {asg.submissions.map((sub: any) => (
                            <div key={sub.id} className="flex items-center justify-between p-3 border border-slate-200 rounded-xl bg-slate-50/70 hover:bg-slate-100/70 transition-colors">
                              <div className="flex flex-col">
                                <span className="text-xs font-bold text-slate-900">{sub.student?.name} <span className="text-[11px] text-slate-500 font-normal">({sub.student?.rollNo || sub.student?.email})</span></span>
                                <span className="text-[10px] text-slate-400">Submitted: {new Date(sub.submittedAt).toLocaleString()} {sub.isLate && <span className="text-rose-500 font-bold ml-1">LATE</span>}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                {sub.textSolution && (
                                  <button className="text-xs text-indigo-600 hover:underline font-semibold" onClick={() => alert(sub.textSolution)}>View Notes</button>
                                )}
                                {sub.fileUrl ? (
                                  <a href={sub.fileUrl} target="_blank" rel="noreferrer" className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer shadow-2xs hover:bg-slate-50">
                                    <Download className="w-3.5 h-3.5 text-indigo-600" /> File
                                  </a>
                                ) : (
                                  <span className="text-xs text-slate-400 italic">No file</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-xs text-slate-400 italic p-4 bg-slate-50 border border-slate-200 rounded-xl text-center">No submissions received yet.</div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 5: TIMETABLE */}
        {activeTab === 'timetable' && (
          <div className="space-y-6">
            <TimetableMonthView slots={timetableSlots} userName={user?.name || 'Faculty'} />
          </div>
        )}

        {/* TAB 6: PLAGIARISM & AI DETECTION */}
        {activeTab === 'plagiarism' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-600" /> Plagiarism & AI Code Detection Audit
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Dual-engine academic integrity scanner: AI LLM code synthesis detection alongside pairwise AST token similarity.
                </p>
              </div>

              {plagiarismReport && (
                <div className="flex items-center p-1 bg-slate-100 rounded-2xl border border-slate-200 gap-1 text-xs font-semibold">
                  <button
                    onClick={() => setPlagSubTab('ai')}
                    className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                      plagSubTab === 'ai'
                        ? 'bg-white text-indigo-600 shadow-2xs font-bold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>AI Detection ({plagiarismReport.aiAnalysis?.length || 0})</span>
                  </button>
                  <button
                    onClick={() => setPlagSubTab('peer')}
                    className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                      plagSubTab === 'peer'
                        ? 'bg-white text-indigo-600 shadow-2xs font-bold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Peer AST Plagiarism ({((plagiarismReport.pairs || plagiarismReport.matches) || []).length} Pairs)</span>
                  </button>
                </div>
              )}
            </div>

            {scanningPlagiarism ? (
              <div className="p-16 text-center bg-white border border-slate-200/90 rounded-2xl text-slate-500 text-xs space-y-3">
                <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
                <div className="font-semibold text-slate-800 text-sm">Evaluating Academic Integrity...</div>
                <div className="text-slate-400">Running AST tokenization & Gemini AI code generation heuristic scans across submissions.</div>
              </div>
            ) : plagiarismReport ? (
              <div className="space-y-4">
                {/* SUBTAB 1: AI-GENERATED CODE DETECTION */}
                {plagSubTab === 'ai' && (
                  <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-2xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-4 gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                          <Bot className="w-4 h-4 text-purple-600" />
                          AI-Generated Code Audit Ledger
                        </h3>
                        <p className="text-xs text-slate-500">
                          Automated evaluation of code style, docstring commentary, Big-O annotations, and canonical LLM synthesis patterns.
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="px-2.5 py-1 bg-rose-50 border border-rose-200 text-rose-700 font-bold rounded-lg">
                          {plagiarismReport.aiAnalysis?.filter((a: any) => a.riskLevel === 'HIGH').length || 0} High AI Risk
                        </span>
                        <span className="px-2.5 py-1 bg-amber-50 border border-amber-200 text-amber-700 font-bold rounded-lg">
                          {plagiarismReport.aiAnalysis?.filter((a: any) => a.riskLevel === 'MODERATE').length || 0} Moderate
                        </span>
                        <span className="px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold rounded-lg">
                          {plagiarismReport.aiAnalysis?.filter((a: any) => a.riskLevel === 'LOW').length || 0} Authentic
                        </span>
                      </div>
                    </div>

                    {(!plagiarismReport.aiAnalysis || plagiarismReport.aiAnalysis.length === 0) ? (
                      <div className="p-10 text-center text-slate-400 text-xs italic bg-slate-50 rounded-xl">
                        No student code submissions available to evaluate for this session.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3">
                        {plagiarismReport.aiAnalysis.map((item: any, idx: number) => {
                          const isHigh = item.riskLevel === 'HIGH';
                          const isMod = item.riskLevel === 'MODERATE';
                          return (
                            <div
                              key={idx}
                              className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                                isHigh
                                  ? 'bg-rose-50/60 border-rose-200'
                                  : isMod
                                  ? 'bg-amber-50/50 border-amber-200'
                                  : 'bg-slate-50/80 border-slate-200'
                              }`}
                            >
                              <div className="space-y-1.5 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-slate-900 text-sm">{item.studentName}</span>
                                  <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono font-bold rounded-md text-[10px]">
                                    {item.rollNo}
                                  </span>
                                  <span className="text-slate-400 text-xs">•</span>
                                  <span className="text-xs text-slate-600 font-medium">{item.questionTitle}</span>
                                </div>

                                <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                                  <span className="font-semibold text-indigo-600">⏱️ Time Taken: {item.timeTaken || 'N/A'}</span>
                                  {item.executionTime !== null && item.executionTime !== undefined && (
                                    <span className="font-mono text-slate-600">⚡ Runtime: {item.executionTime}ms</span>
                                  )}
                                  <span className="font-mono text-slate-600">💻 {(item.language || 'text').toUpperCase()}</span>
                                  <span className="font-bold text-emerald-700">🎯 {item.score} Marks</span>
                                </div>

                                {item.indicators && item.indicators.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5 pt-1">
                                    {item.indicators.map((ind: string, iIdx: number) => (
                                      <span
                                        key={iIdx}
                                        className="px-2 py-0.5 bg-white/90 border border-slate-200 text-slate-700 rounded-md text-[10px]"
                                      >
                                        🔍 {ind}
                                      </span>
                                    ))}
                                  </div>
                                )}

                                {item.verdict && (
                                  <div className="text-[11px] text-slate-600 italic pt-0.5">
                                    &ldquo;{item.verdict}&rdquo;
                                  </div>
                                )}
                              </div>

                              <div className="flex flex-row sm:flex-col items-end justify-between sm:justify-center gap-2 shrink-0">
                                <span
                                  className={`px-3 py-1.5 rounded-xl font-bold text-xs border shadow-2xs flex items-center gap-1.5 ${
                                    isHigh
                                      ? 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse'
                                      : isMod
                                      ? 'bg-amber-100 text-amber-800 border-amber-300'
                                      : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  }`}
                                >
                                  <Bot className="w-3.5 h-3.5" />
                                  <span>{item.aiLikelihood}% AI Probability</span>
                                </span>

                                <button
                                  onClick={() => {
                                    setSelectedStudentCode(item);
                                    setShowCodeModal(true);
                                  }}
                                  className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 shadow-2xs"
                                >
                                  <Code2 className="w-3.5 h-3.5 text-indigo-600" />
                                  <span>Inspect Code</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* SUBTAB 2: PEER AST PLAGIARISM */}
                {plagSubTab === 'peer' && (
                  <div className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-2xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">AST Token Code Similarity & Peer Plagiarism</h3>
                        <p className="text-xs text-slate-500">
                          Scanned {plagiarismReport.scannedSubmissionsCount || 0} student submissions using Abstract Syntax Tree tokenization.
                        </p>
                      </div>
                      <span className="px-3 py-1 bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold rounded-full">
                        {((plagiarismReport.pairs || plagiarismReport.matches) || []).length} Pairs Analyzed
                      </span>
                    </div>

                    {((plagiarismReport.pairs || plagiarismReport.matches) || []).length === 0 ? (
                      <div className="p-8 text-center text-slate-400 text-xs italic bg-slate-50 rounded-xl">
                        {plagiarismReport.message || 'No suspicious code similarity matches found.'}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {((plagiarismReport.pairs || plagiarismReport.matches) || []).map((m: any, idx: number) => {
                          const studentA = m.student1 || m.studentA;
                          const studentB = m.student2 || m.studentB;
                          const isHigh = m.similarity >= 70;
                          return (
                            <div
                              key={idx}
                              className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                isHigh ? 'bg-rose-50/60 border-rose-200' : 'bg-slate-50 border-slate-200'
                              }`}
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  {isHigh && <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />}
                                  <span className="font-bold text-slate-900 text-xs">{studentA}</span>
                                  <span className="text-slate-400 text-xs font-normal">↔</span>
                                  <span className="font-bold text-slate-900 text-xs">{studentB}</span>
                                </div>
                                {m.questionTitle && (
                                  <div className="text-[11px] text-slate-500">
                                    Problem Statement: <strong className="text-slate-700">{m.questionTitle}</strong>
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                <span
                                  className={`px-3 py-1 rounded-full font-bold text-xs ${
                                    isHigh
                                      ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                                  }`}
                                >
                                  {m.similarity}% Similarity
                                </span>

                                {m.code1 && m.code2 && (
                                  <button
                                    onClick={() => {
                                      setSelectedPairCompare(m);
                                      setShowCompareModal(true);
                                    }}
                                    className="px-3 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold cursor-pointer shadow-2xs flex items-center gap-1"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-indigo-600" />
                                    <span>Compare Codes</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-12 text-center bg-white border border-slate-200/90 rounded-2xl text-slate-400 text-xs">
                Select a lab session under &quot;Practical Lab Sessions&quot; to run the Plagiarism & AI detection scan.
              </div>
            )}
          </div>
        )}

        {/* TAB: STUDENT ATTENDANCE (SUBJECT-WISE) */}
        {activeTab === 'attendance' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  <CalendarCheck className="w-5 h-5 text-indigo-600" /> Subject-Wise Student Attendance
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Track student attendance across your allocated subjects and practical lab batches.
                </p>
              </div>

              {/* Subject Selector */}
              {attendanceData?.facultySubjects?.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-semibold">Select Course:</span>
                  <select
                    value={attSelectedSubjId}
                    onChange={(e) => {
                      setAttSelectedSubjId(e.target.value);
                      fetchFacultyAttendance(e.target.value);
                    }}
                    className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 shadow-2xs focus:outline-none focus:border-indigo-600 cursor-pointer"
                  >
                    {attendanceData.facultySubjects.map((s: any) => (
                      <option key={s.id} value={s.id}>
                        {s.code} - {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Attendance Analytics Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs">
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Labs Conducted</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">{attendanceData?.stats?.totalSessions || 0}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Total practical sessions</div>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs">
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Enrolled Students</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">{attendanceData?.stats?.totalStudents || 0}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Across assigned batches</div>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs">
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Avg Attendance</div>
                <div className={`text-2xl font-bold mt-1 ${
                  (attendanceData?.stats?.avgAttendanceRate || 0) >= 75 ? 'text-emerald-600' : 'text-amber-600'
                }`}>
                  {attendanceData?.stats?.avgAttendanceRate || 0}%
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Institution threshold: 75%</div>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs">
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Defaulters (&lt;75%)</div>
                <div className="text-2xl font-bold text-rose-600 mt-1">{attendanceData?.stats?.defaultersCount || 0}</div>
                <div className="text-[11px] text-rose-500 mt-0.5">Students below minimum</div>
              </div>
            </div>

            {/* Student Attendance Roster Table */}
            <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
              <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-700">Filter Batch:</span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      onClick={() => setAttBatchFilter('ALL')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                        attBatchFilter === 'ALL'
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      All Batches
                    </button>
                    {Array.from(new Set(attendanceData?.studentRoster?.map((s: any) => s.batchName) || [])).map((bName: any) => (
                      <button
                        key={bName}
                        onClick={() => setAttBatchFilter(bName)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                          attBatchFilter === bName
                            ? 'bg-slate-900 text-white'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {bName}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by student name or roll no..."
                    value={attSearch}
                    onChange={(e) => setAttSearch(e.target.value)}
                    className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-600 w-full sm:w-64"
                  />
                </div>
              </div>

              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-5">Roll No</th>
                    <th className="py-3 px-5">Student Name</th>
                    <th className="py-3 px-5">Batch / Division</th>
                    <th className="py-3 px-5 text-center">Attended / Total</th>
                    <th className="py-3 px-5">Attendance Rate</th>
                    <th className="py-3 px-5">Exam Eligibility</th>
                    <th className="py-3 px-5 text-right">Session Log</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(!attendanceData?.studentRoster || attendanceData.studentRoster.length === 0) ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400 italic">
                        No students enrolled in this course or no practical sessions held yet.
                      </td>
                    </tr>
                  ) : (
                    attendanceData.studentRoster
                      .filter((st: any) => attBatchFilter === 'ALL' || st.batchName === attBatchFilter)
                      .filter((st: any) => {
                        if (!attSearch) return true;
                        const q = attSearch.toLowerCase();
                        return st.name.toLowerCase().includes(q) || (st.rollNo && st.rollNo.toLowerCase().includes(q));
                      })
                      .map((st: any) => (
                        <tr key={st.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-5 font-mono font-bold text-slate-900">{st.rollNo}</td>
                          <td className="py-3.5 px-5 font-semibold text-slate-900">
                            <div>{st.name}</div>
                            <div className="text-[10px] text-slate-400 font-normal">{st.email}</div>
                          </td>
                          <td className="py-3.5 px-5">
                            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded-md text-slate-700 font-medium text-[11px]">
                              {st.divisionName ? `${st.divisionName} • ` : ''}{st.batchName}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-center font-semibold text-slate-800">
                            {st.attendedCount} / {st.totalEligibleSessions}
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-2 max-w-[140px]">
                              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/80">
                                <div
                                  className={`h-full rounded-full ${
                                    st.percentage >= 75
                                      ? 'bg-emerald-500'
                                      : st.percentage >= 60
                                      ? 'bg-amber-500'
                                      : 'bg-rose-500'
                                  }`}
                                  style={{ width: `${Math.min(100, st.percentage)}%` }}
                                />
                              </div>
                              <span className="font-bold text-xs text-slate-900 min-w-[32px] text-right">
                                {st.percentage}%
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-5">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                st.percentage >= 75
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : st.percentage >= 60
                                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                                  : 'bg-rose-50 text-rose-700 border-rose-200'
                              }`}
                            >
                              {st.percentage >= 75 ? 'Eligible' : st.percentage >= 60 ? 'Warning' : 'Defaulter'}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <button
                              onClick={() => setSelectedStudentHistory(st)}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium cursor-pointer transition-colors"
                            >
                              View History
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

        {/* TAB: FACULTY PROFILE */}
        {activeTab === 'profile' && (
          <div className="space-y-6 max-w-4xl">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <User className="w-5 h-5 text-indigo-600" /> Faculty Profile & Account
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage your instructor identity, department credentials, and security password.
              </p>
            </div>

            {/* Profile Overview Card */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-bold text-2xl flex items-center justify-center shadow-md">
                    {user?.name ? user.name[0].toUpperCase() : 'F'}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{profileData?.user?.name || user?.name}</h3>
                    <div className="text-xs text-slate-500 mt-0.5">{profileData?.user?.email || user?.email}</div>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-bold">
                        FACULTY INSTRUCTOR
                      </span>
                      {profileData?.user?.employeeId && (
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 border border-slate-200 rounded-md text-[10px] font-mono">
                          EMP: {profileData.user.employeeId}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-center w-full sm:w-auto">
                  <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl min-w-[100px]">
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">Subjects</div>
                    <div className="text-base font-bold text-slate-900 mt-0.5">{profileData?.stats?.allocatedSubjectsCount || subjects.length}</div>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl min-w-[100px]">
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">Sessions</div>
                    <div className="text-base font-bold text-slate-900 mt-0.5">{profileData?.stats?.sessionsConducted || sessions.length}</div>
                  </div>
                </div>
              </div>

              {/* Department & Assignment Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-slate-50 border border-slate-200/70 rounded-2xl space-y-1">
                  <div className="text-slate-400 font-semibold uppercase text-[10px]">Academic Department</div>
                  <div className="font-bold text-slate-900 text-sm">
                    {profileData?.user?.department?.name || 'Computer Science & Engineering'}
                  </div>
                  <div className="text-slate-500 text-[11px]">
                    Dept Code: {profileData?.user?.department?.code || 'CSE'}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200/70 rounded-2xl space-y-1">
                  <div className="text-slate-400 font-semibold uppercase text-[10px]">Teaching Allocation</div>
                  <div className="font-bold text-slate-900 text-sm">
                    {subjects.length} Active Courses Allocated
                  </div>
                  <div className="text-slate-500 text-[11px]">
                    Lab Practical Sessions Active
                  </div>
                </div>
              </div>

              {/* Profile Edit & Password Change Form */}
              <form onSubmit={handleUpdateProfile} className="space-y-4 pt-4 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-indigo-600" /> Account Security & Credentials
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
                    <label className="block text-slate-500 mb-1 font-medium text-xs">Email Address (Immutable)</label>
                    <input
                      type="email"
                      disabled
                      value={user?.email || ''}
                      className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-500 cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium text-xs">Current Password</label>
                    <input
                      type="password"
                      placeholder="Enter current password"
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
                    {profileSaving ? 'Saving Updates...' : 'Save Profile Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* LIVE ATTENDEE & APPEARANCE HISTORY ROSTER MODAL */}
        {showRosterModal && rosterSession && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 max-w-xl w-full space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-emerald-600" /> Session Attendance Intelligence
                  </h3>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {rosterSession.subject?.name} • {rosterSession.experiment?.title || 'Experiment'} • Batch: {rosterSession.batch?.name}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                    rosterSession.status === 'ACTIVE'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 animate-pulse'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {rosterSession.status}
                </span>
              </div>

              {/* Locked students alert banner */}
              {rosterSession.lockedStudentsCount > 0 && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between text-xs text-rose-800">
                  <div className="flex items-center gap-2 font-semibold">
                    <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{rosterSession.lockedStudentsCount} student(s) locked out for exceeding 3 tab switches!</span>
                  </div>
                  <span className="text-[11px] text-rose-600 font-mono">Requires Faculty Action</span>
                </div>
              )}

              {/* 2 Attendance Types Selector Tabs */}
              <div className="flex items-center p-1 bg-slate-100 rounded-2xl border border-slate-200/80 gap-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setRosterViewTab('live')}
                  className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    rosterViewTab === 'live'
                      ? 'bg-white text-emerald-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>1. Live Active Now ({rosterSession.sessionEntries?.filter((e: any) => e.isLiveActive).length || 0})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRosterViewTab('all')}
                  className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    rosterViewTab === 'all'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5 text-indigo-500" />
                  <span>2. Full Appearance Log ({rosterSession.sessionEntries?.length || 0})</span>
                </button>
              </div>

              {/* Roster entries list */}
              <div className="max-h-80 overflow-y-auto space-y-2 text-xs">
                {(!rosterSession.sessionEntries || rosterSession.sessionEntries.length === 0) ? (
                  <div className="p-8 text-center text-slate-400 italic">
                    No students have joined this workspace yet. When students click &quot;Start Practical Workspace&quot;, their attendance appears here live.
                  </div>
                ) : rosterViewTab === 'live' && rosterSession.sessionEntries.filter((e: any) => e.isLiveActive).length === 0 ? (
                  <div className="p-8 text-center text-slate-400 italic">
                    No students are currently active in the live tab right now. (Check &quot;Full Appearance Log&quot; to view students who attended earlier).
                  </div>
                ) : (
                  rosterSession.sessionEntries
                    .filter((entry: any) => rosterViewTab === 'all' || entry.isLiveActive)
                    .map((entry: any) => (
                      <div
                        key={entry.id}
                        className={`p-3 rounded-2xl border flex items-center justify-between transition-all ${
                          entry.isLocked
                            ? 'bg-rose-50/80 border-rose-300 shadow-xs'
                            : entry.isLiveActive
                            ? 'bg-emerald-50/40 border-emerald-200'
                            : 'bg-slate-50 border-slate-200/70'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                            entry.isLocked
                              ? 'bg-rose-500'
                              : entry.isLiveActive
                              ? 'bg-emerald-500 animate-ping'
                              : 'bg-slate-300'
                          }`} />
                          <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono font-bold rounded-md text-[10px]">
                            {entry.student?.rollNo || 'N/A'}
                          </span>
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{entry.student?.name}</span>
                              {entry.isLocked && (
                                <span className="px-1.5 py-0.2 bg-rose-600 text-white rounded text-[9px] font-bold">
                                  LOCKED (3/3 Tabs)
                                </span>
                              )}
                              {!entry.isLocked && (entry.tabSwitchCount || 0) > 0 && (
                                <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 border border-amber-300 rounded text-[9px] font-mono">
                                  {entry.tabSwitchCount}/3 Tabs
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                              <span>Joined: {new Date(entry.joinedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              {entry.lastActiveAt && (
                                <span>• Last Active: {new Date(entry.lastActiveAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                              )}
                              {entry.timeTaken && (
                                <span className="font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.2 rounded border border-indigo-100">
                                  ⏱️ {entry.timeTaken}
                                </span>
                              )}
                              {entry.executionTime !== null && entry.executionTime !== undefined && (
                                <span className="text-slate-600 font-mono">
                                  ⚡ {entry.executionTime}ms
                                </span>
                              )}
                              {entry.hasSubmitted && (
                                <span className="text-emerald-600 font-bold">
                                  • {entry.score} Marks
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {entry.code ? (
                            <button
                              onClick={() => {
                                setSelectedStudentCode({
                                  studentName: entry.student?.name,
                                  rollNo: entry.student?.rollNo,
                                  questionTitle: entry.questionTitle || rosterSession.experiment?.title,
                                  language: entry.language || 'c',
                                  code: entry.code,
                                  executionTime: entry.executionTime,
                                  timeTaken: entry.timeTaken,
                                  score: entry.score,
                                  attemptStatus: entry.attemptStatus,
                                  submittedAt: entry.submittedAt,
                                });
                                setShowCodeModal(true);
                              }}
                              className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all shadow-2xs"
                              title="Inspect student code submission & execution metrics"
                            >
                              <Code2 className="w-3.5 h-3.5 text-indigo-600" />
                              <span>View Code</span>
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">No code run</span>
                          )}

                          {entry.isLocked ? (
                            <button
                              onClick={() => handleUnlockStudent(rosterSession.id, entry.student?.id)}
                              disabled={unlockingStudentId === entry.student?.id}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl font-bold text-xs shadow-xs flex items-center gap-1 cursor-pointer transition-all"
                              title="Authorize student to resume live lab workspace"
                            >
                              <Unlock className="w-3.5 h-3.5" />
                              <span>{unlockingStudentId === entry.student?.id ? 'Unlocking...' : 'Allow to Continue'}</span>
                            </button>
                          ) : (
                            <span className={`px-2 py-1 rounded-lg text-[10px] font-semibold border ${
                              entry.isLiveActive
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}>
                              {entry.isLiveActive ? 'Live in Lab' : 'Offline / Left'}
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-700">
                  Total Appeared: {rosterSession.sessionEntries?.length || 0} • Live Present: {rosterSession.sessionEntries?.filter((e: any) => e.isLiveActive).length || 0}
                </span>
                <button
                  onClick={() => setShowRosterModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STUDENT SESSION HISTORY MODAL */}
        {selectedStudentHistory && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 max-w-lg w-full space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Attendance Log: {selectedStudentHistory.name}
                  </h3>
                  <div className="text-[11px] text-slate-500 font-mono">
                    Roll No: {selectedStudentHistory.rollNo} • {selectedStudentHistory.batchName}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                    selectedStudentHistory.percentage >= 75
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {selectedStudentHistory.percentage}% Attendance
                </span>
              </div>

              <div className="max-h-80 overflow-y-auto space-y-2 text-xs">
                {selectedStudentHistory.attendanceLog?.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 italic">No session records found.</div>
                ) : (
                  selectedStudentHistory.attendanceLog.map((log: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 border border-slate-200/70 rounded-xl flex items-center justify-between"
                    >
                      <div>
                        <div className="font-semibold text-slate-900">{log.experimentTitle}</div>
                        <div className="text-[10px] text-slate-400">
                          {new Date(log.date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                      </div>
                      <div className="text-right">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            log.status === 'PRESENT'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {log.status}
                        </span>
                        {log.joinedAt && (
                          <div className="text-[9px] text-slate-400 mt-0.5 font-mono">
                            {new Date(log.joinedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => setSelectedStudentHistory(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CREATE / EDIT EXPERIMENT MODAL */}
        {showExpModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 max-w-md w-full space-y-4 shadow-2xl">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
                {editingExperiment ? 'Edit Course Experiment' : 'Add Course Experiment'}
              </h3>
              <form onSubmit={handleSaveExperiment} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Experiment Number</label>
                  <input
                    type="number"
                    required
                    value={expNo}
                    onChange={(e) => setExpNo(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Experiment Title</label>
                  <input
                    type="text"
                    required
                    value={expTitle}
                    onChange={(e) => setExpTitle(e.target.value)}
                    placeholder="e.g. Matrix Multiplication & Arrays"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Description / Problem Statement</label>
                  <textarea
                    rows={3}
                    value={expDesc}
                    onChange={(e) => setExpDesc(e.target.value)}
                    placeholder="Write instructions for students..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowExpModal(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs"
                  >
                    {editingExperiment ? 'Update Experiment' : 'Save Experiment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* SCHEDULE SESSION MODAL */}
        {showSessionModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 max-w-md w-full space-y-4 shadow-2xl">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">Schedule Practical Lab Session</h3>
              <form onSubmit={handleScheduleSession} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Subject</label>
                  <select
                    value={sessSubjId}
                    onChange={(e) => {
                      setSessSubjId(e.target.value);
                      fetchExperiments(e.target.value);
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Experiment</label>
                  <select
                    value={sessExpId}
                    onChange={(e) => setSessExpId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  >
                    {experiments.map((e) => (
                      <option key={e.id} value={e.id}>
                        #{e.experimentNo}: {e.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Allocated Student Batch</label>
                  <select
                    value={sessBatchId}
                    onChange={(e) => setSessBatchId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  >
                    {(subjects.find(s => s.id === (sessSubjId || selectedSubjectId || subjects[0]?.id))?.allocatedBatches || []).map((b: any) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.division?.name || 'Div'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Start Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={sessStart}
                    onChange={(e) => setSessStart(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">End Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={sessEnd}
                    onChange={(e) => setSessEnd(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowSessionModal(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs"
                  >
                    Save Schedule
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* CREATE QUESTION MODAL */}
        {showQuestionModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 max-w-md w-full space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
                {editingQuestion ? 'Edit Practical Question' : 'Add Practical Question'}
              </h3>
              <form onSubmit={handleSaveQuestion} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Question Title</label>
                  <input
                    type="text"
                    required
                    value={qTitle}
                    onChange={(e) => setQTitle(e.target.value)}
                    placeholder="e.g. Implement Matrix Multiplication"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Problem Description</label>
                  <textarea
                    rows={2}
                    value={qDesc}
                    onChange={(e) => setQDesc(e.target.value)}
                    placeholder="Problem details..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Difficulty</label>
                  <select
                    value={qDiff}
                    onChange={(e) => setQDiff(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  >
                    <option value="EASY">EASY</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HARD">HARD</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-slate-700 font-bold">Test Cases</label>
                    <button
                      type="button"
                      onClick={() => setQTestCases([...qTestCases, { input: '', expectedOutput: '', isHidden: false }])}
                      className="text-[10px] bg-indigo-50 border border-indigo-200 text-indigo-700 px-2 py-1 rounded-lg font-bold hover:bg-indigo-100 cursor-pointer"
                    >
                      + Add Test Case
                    </button>
                  </div>
                  {qTestCases.map((tc, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 relative">
                      {qTestCases.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setQTestCases(qTestCases.filter((_, i) => i !== idx))}
                          className="absolute top-2.5 right-2.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-1">Input</label>
                        <input
                          type="text"
                          value={tc.input}
                          onChange={(e) => {
                            const newTc = [...qTestCases];
                            newTc[idx].input = e.target.value;
                            setQTestCases(newTc);
                          }}
                          placeholder="e.g. 1 2"
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-1">Expected Output</label>
                        <input
                          type="text"
                          value={tc.expectedOutput}
                          onChange={(e) => {
                            const newTc = [...qTestCases];
                            newTc[idx].expectedOutput = e.target.value;
                            setQTestCases(newTc);
                          }}
                          placeholder="e.g. 3"
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-900"
                        />
                      </div>
                      <label className="flex items-center gap-2 mt-1 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={tc.isHidden} 
                          onChange={(e) => {
                            const newTc = [...qTestCases];
                            newTc[idx].isHidden = e.target.checked;
                            setQTestCases(newTc);
                          }}
                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="text-[10px] font-semibold text-slate-600">Hidden Evaluation Case</span>
                      </label>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowQuestionModal(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs"
                  >
                    {editingQuestion ? 'Update Question' : 'Save Question'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* CREATE ASSIGNMENT MODAL */}
        {showAssignModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 max-w-md w-full space-y-4 shadow-2xl">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">Create Course Assignment</h3>
              <form onSubmit={handleCreateAssignment} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Subject</label>
                  <select
                    value={asgSubjId}
                    onChange={(e) => setAsgSubjId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Batch</label>
                  <select
                    value={asgBatchId}
                    onChange={(e) => setAsgBatchId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  >
                    {(subjects.find(s => s.id === (asgSubjId || selectedSubjectId || subjects[0]?.id))?.allocatedBatches || []).map((b: any) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.division?.name || 'Div'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Assignment Title</label>
                  <input
                    type="text"
                    required
                    value={asgTitle}
                    onChange={(e) => setAsgTitle(e.target.value)}
                    placeholder="e.g. Case Study: Neural Network Architectures"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Description</label>
                  <textarea
                    rows={2}
                    value={asgDesc}
                    onChange={(e) => setAsgDesc(e.target.value)}
                    placeholder="Assignment guidelines..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Deadline</label>
                  <input
                    type="datetime-local"
                    required
                    value={asgDeadline}
                    onChange={(e) => setAsgDeadline(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowAssignModal(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs"
                  >
                    Post Assignment
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* BULK QUESTION IMPORT MODAL */}
        {showQuestionImportModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 max-w-lg w-full space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Import Questions from Spreadsheet</h3>
                    <p className="text-[11px] text-slate-500">Target: {targetExpTitleForImport}</p>
                  </div>
                </div>
                <button
                  onClick={() => { setShowQuestionImportModal(false); setQuestionImportFeedback(null); }}
                  className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleBulkImportQuestions} className="space-y-4 text-xs">
                <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-indigo-900">Questions CSV Template</div>
                    <div className="text-[11px] text-indigo-700">Pre-formatted with test case columns and example rows.</div>
                  </div>
                  <a
                    href="/api/faculty/questions/import"
                    download
                    className="px-3 py-1.5 bg-white border border-indigo-300 text-indigo-700 hover:bg-indigo-50 rounded-lg font-semibold text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Download className="w-3.5 h-3.5" /> Template
                  </a>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Select Excel (.xlsx, .xls) or CSV File</label>
                  <input
                    type="file"
                    required
                    accept=".xlsx, .xls, .csv"
                    onChange={(e) => setQuestionImportFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
                  />
                </div>

                {questionImportFeedback && (
                  <div
                    className={`p-3 rounded-xl border text-xs ${
                      questionImportFeedback.success
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-800'
                    }`}
                  >
                    <div className="font-semibold">{questionImportFeedback.message}</div>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => { setShowQuestionImportModal(false); setQuestionImportFeedback(null); }}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={questionImporting || !questionImportFile}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl font-semibold flex items-center gap-2 cursor-pointer shadow-xs"
                  >
                    {questionImporting ? 'Importing...' : 'Upload & Import'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {/* STUDENT CODE & EXECUTION METRICS MODAL */}
        {showCodeModal && selectedStudentCode && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              {/* Modal Header */}
              <div className="p-5 sm:p-6 border-b border-slate-100 flex items-start justify-between bg-slate-50/50">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 bg-indigo-50 text-indigo-700 rounded-lg">
                      <Code2 className="w-5 h-5" />
                    </span>
                    <h3 className="text-base font-bold text-slate-900">
                      {selectedStudentCode.studentName}
                    </h3>
                    <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono font-bold rounded-md text-xs">
                      {selectedStudentCode.rollNo || 'N/A'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">
                    Problem Statement: <strong className="text-slate-800">{selectedStudentCode.questionTitle || 'Practical Task'}</strong>
                  </div>
                </div>

                <button
                  onClick={() => setShowCodeModal(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Metrics Header Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-4 sm:p-6 bg-slate-50 border-b border-slate-100 text-xs">
                <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-0.5">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Time Taken (Lab)</div>
                  <div className="text-sm font-extrabold text-indigo-600">
                    ⏱️ {selectedStudentCode.timeTaken || 'In Lab'}
                  </div>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-0.5">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Execution Runtime</div>
                  <div className="text-sm font-extrabold text-slate-900 font-mono">
                    ⚡ {selectedStudentCode.executionTime !== null && selectedStudentCode.executionTime !== undefined ? `${selectedStudentCode.executionTime} ms` : 'N/A'}
                  </div>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-0.5">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Score & Status</div>
                  <div className="text-sm font-extrabold text-emerald-600">
                    🎯 {selectedStudentCode.score ?? 0} Marks
                  </div>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-0.5">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Language</div>
                  <div className="text-sm font-extrabold text-slate-900 uppercase font-mono">
                    💻 {selectedStudentCode.language || 'C'}
                  </div>
                </div>
              </div>

              {/* Optional AI breakdown banner */}
              {selectedStudentCode.aiLikelihood !== undefined && (
                <div className={`p-4 mx-6 mt-4 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                  selectedStudentCode.riskLevel === 'HIGH'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : selectedStudentCode.riskLevel === 'MODERATE'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}>
                  <div className="space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <Bot className="w-4 h-4" />
                      <span>AI Detection Score: {selectedStudentCode.aiLikelihood}% Probability ({selectedStudentCode.riskLevel} Risk)</span>
                    </div>
                    {selectedStudentCode.indicators && selectedStudentCode.indicators.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {selectedStudentCode.indicators.map((ind: string, iIdx: number) => (
                          <span key={iIdx} className="px-2 py-0.5 bg-white/80 rounded text-[10px] border border-black/5">
                            {ind}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  {selectedStudentCode.verdict && (
                    <div className="text-[11px] italic opacity-85">
                      &ldquo;{selectedStudentCode.verdict}&rdquo;
                    </div>
                  )}
                </div>
              )}

              {/* Code Viewer Container */}
              <div className="p-4 sm:p-6 flex-1 overflow-hidden flex flex-col min-h-0">
                <div className="flex items-center justify-between pb-2 text-xs text-slate-500">
                  <span className="font-mono text-[11px]">
                    solution.{selectedStudentCode.language === 'cpp' ? 'cpp' : selectedStudentCode.language === 'c' ? 'c' : selectedStudentCode.language === 'python' ? 'py' : 'txt'}
                    {' '}• {(selectedStudentCode.code || '').split('\n').length} lines
                  </span>
                  <button
                    onClick={() => {
                      if (selectedStudentCode.code) {
                        navigator.clipboard.writeText(selectedStudentCode.code);
                        setCopiedCode(true);
                        setTimeout(() => setCopiedCode(false), 2000);
                      }
                    }}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                  </button>
                </div>

                <div className="flex-1 overflow-auto rounded-2xl bg-slate-950 p-4 font-mono text-xs text-slate-100 border border-slate-800 shadow-inner">
                  {selectedStudentCode.code ? (
                    <div className="table w-full">
                      {selectedStudentCode.code.split('\n').map((line: string, lIdx: number) => (
                        <div key={lIdx} className="table-row hover:bg-slate-900/60 leading-relaxed">
                          <span className="table-cell select-none pr-4 text-right text-slate-600 border-r border-slate-800 text-[11px] w-8">
                            {lIdx + 1}
                          </span>
                          <span className="table-cell pl-4 whitespace-pre font-mono">
                            {line || ' '}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-slate-500 italic">
                      No code submitted for this experiment attempt.
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50/50 flex justify-end">
                <button
                  onClick={() => setShowCodeModal(false)}
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs"
                >
                  Close Code Inspector
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SIDE-BY-SIDE PLAGIARISM CODE COMPARISON MODAL */}
        {showCompareModal && selectedPairCompare && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl max-w-5xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
              {/* Header */}
              <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Search className="w-4 h-4 text-indigo-600" />
                    AST Code Similarity Comparison
                  </h3>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Problem: <strong className="text-slate-800">{selectedPairCompare.questionTitle}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border shadow-2xs ${
                    selectedPairCompare.similarity >= 70
                      ? 'bg-rose-100 text-rose-800 border-rose-300'
                      : 'bg-amber-100 text-amber-800 border-amber-300'
                  }`}>
                    {selectedPairCompare.similarity}% Similarity
                  </span>
                  <button
                    onClick={() => setShowCompareModal(false)}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-all cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Two columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 flex-1 overflow-hidden min-h-0">
                {/* Student 1 */}
                <div className="flex flex-col min-h-0 bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden">
                  <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs font-bold text-slate-200 flex justify-between items-center">
                    <span>{selectedPairCompare.student1}</span>
                    <span className="text-[10px] text-slate-400 uppercase font-mono">{selectedPairCompare.language || 'Code'}</span>
                  </div>
                  <div className="p-3 flex-1 overflow-auto font-mono text-xs text-slate-100">
                    <pre className="whitespace-pre">{selectedPairCompare.code1 || 'No code'}</pre>
                  </div>
                </div>

                {/* Student 2 */}
                <div className="flex flex-col min-h-0 bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden">
                  <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs font-bold text-slate-200 flex justify-between items-center">
                    <span>{selectedPairCompare.student2}</span>
                    <span className="text-[10px] text-slate-400 uppercase font-mono">{selectedPairCompare.language || 'Code'}</span>
                  </div>
                  <div className="p-3 flex-1 overflow-auto font-mono text-xs text-slate-100">
                    <pre className="whitespace-pre">{selectedPairCompare.code2 || 'No code'}</pre>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
                <button
                  onClick={() => setShowCompareModal(false)}
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs"
                >
                  Close Comparison
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </SidebarLayout>
  );
}
