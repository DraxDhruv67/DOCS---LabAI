'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import SidebarLayout from '@/components/SidebarLayout';
import {
  Building2,
  Users,
  BookOpen,
  Calendar,
  Layers,
  Plus,
  Shield,
  UserPlus,
  Sliders,
  TrendingUp,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Sparkles,
  Edit,
  Trash2,
  Search,
  UserCheck,
  Briefcase,
  Settings2,
  FileSpreadsheet,
  Upload,
  Download,
  CalendarCheck,
  User,
  Lock,
  Code2,
  Eye,
  X,
  Clock,
  AlertTriangle,
  Filter,
} from 'lucide-react';

export default function AdminDashboard() { 
  const adminTabs = [
    { id: 'hierarchy', label: 'Academic Structure', icon: Layers },
    { id: 'users', label: 'User Directory', icon: Users },
    { id: 'subjects', label: 'Course Catalog', icon: BookOpen },
    { id: 'attendance', label: 'Overall Attendance', icon: CalendarCheck },
    { id: 'allocations', label: 'Faculty Allocations', icon: UserCheck },
    { id: 'timetable', label: 'Timetable Slots', icon: Calendar },
    { id: 'rubrics', label: 'Evaluation Rubrics', icon: Sliders },
    { id: 'analytics', label: 'System Analytics', icon: TrendingUp },
    { id: 'profile', label: 'Admin Profile', icon: User },
  ];

  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'hierarchy' | 'users' | 'subjects' | 'allocations' | 'timetable' | 'rubrics' | 'analytics' | 'attendance' | 'profile'>(
    'hierarchy'
  );

  // Data states
  const [sessions, setSessions] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [allocations, setAllocations] = useState<any[]>([]);
  const [rubrics, setRubrics] = useState<any[]>([]);
  const [timetableSlots, setTimetableSlots] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);

  // Filter states
  const [userRoleFilter, setUserRoleFilter] = useState<'ALL' | 'STUDENT' | 'FACULTY' | 'ADMIN'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');

  // Student directory filters
  const [studentYearFilter, setStudentYearFilter] = useState<string>('ALL');
  const [studentDivFilter, setStudentDivFilter] = useState<string>('ALL');
  const [studentSearch, setStudentSearch] = useState<string>('');

  // Analytics telemetry states
  const [analyticsSessions, setAnalyticsSessions] = useState<any[]>([]);
  const [selectedAnalyticsSession, setSelectedAnalyticsSession] = useState<any>(null);
  const [analyticsSearchQuery, setAnalyticsSearchQuery] = useState('');
  const [analyticsStatusFilter, setAnalyticsStatusFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED'>('ALL');

  // Unified Academic Hierarchy Modal
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [configSubTab, setConfigSubTab] = useState<'session' | 'department' | 'class' | 'semester' | 'division' | 'batch'>('session');

  // Modals state
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [editingHierarchy, setEditingHierarchy] = useState<{type: string, entity: any} | null>(null);
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [showRubricModal, setShowRubricModal] = useState(false);
  const [showTimetableModal, setShowTimetableModal] = useState(false);
  const [showAllocationModal, setShowAllocationModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importType, setImportType] = useState<'students' | 'faculty' | 'allocations'>('students');
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{ success?: boolean; message?: string } | null>(null);

  // Form states
  const [newSessionRange, setNewSessionRange] = useState('');
  const [newSessionIsCurrent, setNewSessionIsCurrent] = useState(true);
  const [newDeptCode, setNewDeptCode] = useState('');
  const [newDeptName, setNewDeptName] = useState('');

  // Study Year form
  const [syName, setSyName] = useState('SY');
  const [sySessionId, setSySessionId] = useState('');
  const [syDeptId, setSyDeptId] = useState('');

  // Semester form
  const [semDeptId, setSemDeptId] = useState('');
  const [semStudyYearId, setSemStudyYearId] = useState('');
  const [semNumber, setSemNumber] = useState('3');
  const [semName, setSemName] = useState('Semester 3');

  // Division form
  const [divDeptId, setDivDeptId] = useState('');
  const [divSyId, setDivSyId] = useState('');
  const [divSemId, setDivSemId] = useState('');
  const [divName, setDivName] = useState('Division D');

  // Batch form
  const [batchDeptId, setBatchDeptId] = useState('');
  const [batchSyId, setBatchSyId] = useState('');
  const [batchSemId, setBatchSemId] = useState('');
  const [batchDivId, setBatchDivId] = useState('');
  const [batchName, setBatchName] = useState('Batch 1');

  // User form
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [userRole, setUserRole] = useState<'STUDENT' | 'FACULTY' | 'ADMIN'>('STUDENT');
  const [userRollNo, setUserRollNo] = useState('');
  const [userEmployeeId, setUserEmployeeId] = useState('');
  const [userDeptId, setUserDeptId] = useState('');
  const [userStudyYearId, setUserStudyYearId] = useState('');
  const [userBatchId, setUserBatchId] = useState('');

  // Subject form
  const [subjCode, setSubjCode] = useState('');
  const [subjName, setSubjName] = useState('');
  const [subjDeptId, setSubjDeptId] = useState('');
  const [subjStudyYearId, setSubjStudyYearId] = useState('');
  const [subjSemesterId, setSubjSemesterId] = useState('');
  const [subjRubricId, setSubjRubricId] = useState('');
  const [subjError, setSubjError] = useState('');

  // Allocation form
  const [allocSubjId, setAllocSubjId] = useState('');
  const [allocBatchId, setAllocBatchId] = useState('');
  const [allocFacultyId, setAllocFacultyId] = useState('');

  // Rubric form
  const DEFAULT_RUBRIC_CRITERIA = [
    { category: 'Program Logic & Code Structure', marks: 5 },
    { category: 'Test Case Output Accuracy', marks: 3 },
    { category: 'Viva Voce & Understanding', marks: 2 },
  ];
  const [editingRubricId, setEditingRubricId] = useState<string | null>(null);
  const [rubricTitle, setRubricTitle] = useState('');
  const [rubricMaxMarks, setRubricMaxMarks] = useState('10');
  const [rubricCriteria, setRubricCriteria] = useState<{ category: string; marks: string | number }[]>(
    DEFAULT_RUBRIC_CRITERIA
  );
  const [rubricError, setRubricError] = useState('');

  // Timetable form
  const [ttSessionId, setTtSessionId] = useState('');
  const [ttDeptId, setTtDeptId] = useState('');
  const [ttStudyYearId, setTtStudyYearId] = useState('');
  const [ttDivId, setTtDivId] = useState('');
  const [ttBatchId, setTtBatchId] = useState('');
  const [ttSubjectId, setTtSubjectId] = useState('');
  const [ttFacultyId, setTtFacultyId] = useState('');
  const [ttDay, setTtDay] = useState('MONDAY');
  const [ttStart, setTtStart] = useState('09:00');
  const [ttEnd, setTtEnd] = useState('11:00');
  const [ttRoom, setTtRoom] = useState('Data Science Lab 302');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (!res.ok) {
          document.cookie = 'docs_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
          window.location.href = '/login';
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data && data.user) {
          setUser(data.user);
          loadAllData();
        } else {
          document.cookie = 'docs_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
          window.location.href = '/login';
        }
      })
      .catch(() => {
        document.cookie = 'docs_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        window.location.href = '/login';
      });
  }, []);

  // Attendance states
  const [attendanceData, setAttendanceData] = useState<any>(null);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [attFilterDept, setAttFilterDept] = useState<string>('ALL');
  const [attSearch, setAttSearch] = useState<string>('');

  // Profile states
  const [profileData, setProfileData] = useState<any>(null);
  const [profileName, setProfileName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profileMsg, setProfileMsg] = useState<{ success?: boolean; text: string } | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);

  useEffect(() => {
    if (activeTab === 'attendance') {
      setLoadingAttendance(true);
      fetch('/api/attendance')
        .then((res) => res.json())
        .then((d) => {
          if (d.role === 'ADMIN') {
            setAttendanceData(d);
          }
        })
        .finally(() => setLoadingAttendance(false));
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'profile') {
      fetchAdminProfile();
    }
  }, [activeTab]);

  const fetchAdminProfile = () => {
    fetch('/api/users/profile')
      .then((res) => res.json())
      .then((d) => {
        if (d.user) {
          setProfileData(d);
          setProfileName(d.user.name);
        }
      });
  };

  const handleUpdateAdminProfile = async (e: React.FormEvent) => {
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
      setProfileMsg({ success: true, text: 'Admin profile updated successfully!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      fetchAdminProfile();
    } catch (err: any) {
      setProfileMsg({ success: false, text: err.message || 'Error updating profile' });
    } finally {
      setProfileSaving(false);
    }
  };

  const loadAllData = () => {
    fetch('/api/admin/academic-sessions')
      .then((res) => res.json())
      .then((d) => {
        const sessList = d.sessions || [];
        setSessions(sessList);
        const current = sessList.find((s: any) => s.isCurrent) || sessList[0];
        if (current) {
          setSelectedSessionId((prev) => prev || current.id);
          if (!sySessionId) setSySessionId(current.id);
        }
      });

    fetch('/api/admin/departments')
      .then((res) => res.json())
      .then((d) => {
        const depts = d.departments || [];
        setDepartments(depts);
        if (depts.length > 0) {
          if (!syDeptId) setSyDeptId(depts[0].id);
          if (!semDeptId) setSemDeptId(depts[0].id);
          if (!divDeptId) setDivDeptId(depts[0].id);
          if (!batchDeptId) setBatchDeptId(depts[0].id);
          if (depts[0].studyYears?.length > 0) {
            if (!semStudyYearId) setSemStudyYearId(depts[0].studyYears[0].id);
            if (!divSyId) setDivSyId(depts[0].studyYears[0].id);
            if (!batchSyId) setBatchSyId(depts[0].studyYears[0].id);
            if (depts[0].studyYears[0].semesters?.length > 0) {
              if (!divSemId) setDivSemId(depts[0].studyYears[0].semesters[0].id);
              if (!batchSemId) setBatchSemId(depts[0].studyYears[0].semesters[0].id);
            }
          }
        }
      });

    fetch('/api/admin/users')
      .then((res) => res.json())
      .then((d) => setUsers(d.users || []));

    fetch('/api/admin/subjects')
      .then((res) => res.json())
      .then((d) => setSubjects(d.subjects || []));

    fetch('/api/admin/allocations')
      .then((res) => res.json())
      .then((d) => setAllocations(d.allocations || []));

    fetch('/api/admin/rubrics')
      .then((res) => res.json())
      .then((d) => setRubrics(d.rubrics || []));

    fetch('/api/admin/timetable')
      .then((res) => res.json())
      .then((d) => setTimetableSlots(d.timetableSlots || []));

    fetch('/api/analytics?type=summary')
      .then((res) => res.json())
      .then((d) => {
        setAnalytics(d.stats || null);
        setAnalyticsSessions(d.sessions || []);
      });
  };

  const handleEditEntity = (type: string, entity: any) => { setEditingHierarchy({ type, entity }); };

  const handleSaveHierarchy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHierarchy) return;
    const { type, entity } = editingHierarchy;
    const payload: any = { id: entity.id, name: entity.name };
    if (type === 'academic-sessions') { payload.yearRange = entity.yearRange; payload.isCurrent = entity.isCurrent; }
    if (type === 'departments') { payload.code = entity.code; }
    if (type === 'study-years') { payload.academicSessionId = entity.academicSessionId; payload.departmentId = entity.departmentId; }
    if (type === 'semesters') { payload.studyYearId = entity.studyYearId; payload.number = parseInt(entity.number, 10); }
    if (type === 'divisions') { payload.studyYearId = entity.studyYearId; payload.semesterId = entity.semesterId; }
    if (type === 'batches') { payload.divisionId = entity.divisionId; }
    await fetch(`/api/admin/${type}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    setEditingHierarchy(null);
    loadAllData();
  };

  const handleDeleteHierarchy = async (type: string, id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/admin/${type}?id=${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const d = await res.json();
        alert(d.error || 'Failed to delete');
        return;
      }
      loadAllData();
    } catch (err: any) {
      alert(err.message || 'Error deleting entity');
    }
  };

  const handleSetCurrentSession = async (sessionId: string) => {
    try {
      await fetch('/api/admin/academic-sessions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: sessionId, isCurrent: true }),
      });
      loadAllData();
    } catch (e: any) {
      alert(e.message || 'Error setting current session');
    }
  };

  const openQuickAdd = (tab: 'session' | 'department' | 'class' | 'semester' | 'division' | 'batch', context?: any) => {
    setConfigSubTab(tab);
    if (context) {
      if (context.deptId) {
        setSyDeptId(context.deptId);
        setSemDeptId(context.deptId);
        setDivDeptId(context.deptId);
        setBatchDeptId(context.deptId);
      }
      if (context.studyYearId) {
        setSemStudyYearId(context.studyYearId);
        setDivSyId(context.studyYearId);
        setBatchSyId(context.studyYearId);
      }
      if (context.semesterId) {
        setDivSemId(context.semesterId);
        setBatchSemId(context.semesterId);
      }
      if (context.divisionId) {
        setBatchDivId(context.divisionId);
      }
      if (context.sessionId) {
        setSySessionId(context.sessionId);
      }
    }
    setShowConfigModal(true);
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importFile) return;
    setImporting(true);
    setImportFeedback(null);

    try {
      const formData = new FormData();
      formData.append('file', importFile);
      formData.append('type', importType);

      const res = await fetch('/api/admin/import', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Import failed');
      }

      setImportFeedback({
        success: true,
        message: `Successfully imported ${data.importedCount} records for ${importType}!`,
      });
      setImportFile(null);
      loadAllData();
    } catch (err: any) {
      setImportFeedback({
        success: false,
        message: err.message || 'Import error occurred',
      });
    } finally {
      setImporting(false);
    }
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/admin/academic-sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ yearRange: newSessionRange || '2026-2027', isCurrent: newSessionIsCurrent }),
    });
    setNewSessionRange('');
    setShowConfigModal(false);
    loadAllData();
  };

  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/admin/departments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: newDeptCode || 'CSE-DS', name: newDeptName || 'Data Science' }),
    });
    setNewDeptCode('');
    setNewDeptName('');
    setShowConfigModal(false);
    loadAllData();
  };

  const handleCreateStudyYear = async (e: React.FormEvent) => {
    e.preventDefault();
    const activeSession = sessions.find((s) => s.id === selectedSessionId) || sessions.find((s) => s.isCurrent) || sessions[0];
    await fetch('/api/admin/study-years', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: syName || 'SY',
        academicSessionId: sySessionId || activeSession?.id,
        departmentId: syDeptId || departments[0]?.id,
      }),
    });
    setShowConfigModal(false);
    loadAllData();
  };

  const handleCreateSemester = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetDept = departments.find((d) => d.id === (semDeptId || departments[0]?.id));
    const targetStudyYear = targetDept?.studyYears?.find((sy: any) => sy.id === semStudyYearId) || targetDept?.studyYears?.[0];
    if (!targetStudyYear) {
      alert('Please select a valid Study Year / Class');
      return;
    }
    await fetch('/api/admin/semesters', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studyYearId: targetStudyYear.id,
        number: parseInt(semNumber || '1', 10),
        name: semName || `Semester ${semNumber || 1}`,
      }),
    });
    setShowConfigModal(false);
    loadAllData();
  };

  const handleCreateDivision = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetDept = departments.find((d) => d.id === (divDeptId || departments[0]?.id));
    const targetSy = targetDept?.studyYears?.find((sy: any) => sy.id === divSyId) || targetDept?.studyYears?.[0];
    const targetSem = targetSy?.semesters?.find((s: any) => s.id === divSemId) || targetSy?.semesters?.[0];

    await fetch('/api/admin/divisions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: divName || 'Division A',
        studyYearId: targetSy?.id,
        semesterId: targetSem?.id,
      }),
    });
    setShowConfigModal(false);
    loadAllData();
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    let finalDivId = batchDivId;
    if (!finalDivId) {
      const targetDept = departments.find((d) => d.id === (batchDeptId || departments[0]?.id));
      const targetSy = targetDept?.studyYears?.find((sy: any) => sy.id === batchSyId) || targetDept?.studyYears?.[0];
      const targetSem = targetSy?.semesters?.find((s: any) => s.id === batchSemId) || targetSy?.semesters?.[0];
      finalDivId = targetSem?.divisions?.[0]?.id || targetSy?.divisions?.[0]?.id || allDivisions[0]?.id;
    }
    if (!finalDivId) {
      alert('Please create or select a Division first');
      return;
    }
    await fetch('/api/admin/batches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: batchName || 'Batch 1',
        divisionId: finalDivId,
      }),
    });
    setShowConfigModal(false);
    loadAllData();
  };

  // Full academic lineage mapping for robust department and study-year batch filtering
  const allBatchesWithLineage = departments.flatMap((dept) =>
    (dept.studyYears || []).flatMap((sy: any) => {
      const divMap = new Map<string, any>();
      (sy.divisions || []).forEach((d: any) => divMap.set(d.id, d));
      (sy.semesters || []).forEach((sem: any) => {
        (sem.divisions || []).forEach((d: any) => divMap.set(d.id, d));
      });

      return Array.from(divMap.values()).flatMap((div: any) =>
        (div.batches || []).map((b: any) => ({
          ...b,
          departmentId: dept.id,
          departmentName: dept.name,
          departmentCode: dept.code,
          studyYearId: sy.id,
          studyYearName: sy.name,
          divisionId: div.id,
          divisionName: div.name,
        }))
      );
    })
  );

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: userName,
      email: userEmail,
      password: userPassword,
      role: userRole,
      rollNo: userRollNo,
      employeeId: userEmployeeId,
      departmentId: userDeptId || null,
      batchId: userRole === 'STUDENT' ? (userBatchId || null) : null,
    };

    try {
      let res;
      if (editingUser) {
        res = await fetch(`/api/admin/users/${editingUser.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/admin/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const resData = await res.json();
      if (!res.ok) {
        alert(resData.error || 'Failed to save user');
        return;
      }

      setShowUserModal(false);
      setEditingUser(null);
      loadAllData();
    } catch (err: any) {
      alert(err.message || 'Error saving user');
    }
  };

  const openCreateUserModal = () => {
    setEditingUser(null);
    setUserName('');
    setUserEmail('');
    setUserPassword('');
    setUserRole('STUDENT');
    setUserRollNo('');
    setUserEmployeeId('');
    setUserDeptId(departments[0]?.id || '');
    setUserStudyYearId('');
    setUserBatchId('');
    setShowUserModal(true);
  };

  const openEditUserModal = (targetUser: any) => {
    setEditingUser(targetUser);
    setUserName(targetUser.name || '');
    setUserEmail(targetUser.email || '');
    setUserPassword('');
    setUserRole(targetUser.role || 'STUDENT');
    setUserRollNo(targetUser.rollNo || '');
    setUserEmployeeId(targetUser.employeeId || '');

    const userBatchTargetId = targetUser.batch?.id || targetUser.batchId || '';
    const lineage = allBatchesWithLineage.find((b) => b.id === userBatchTargetId);
    const resolvedDeptId = lineage?.departmentId || targetUser.department?.id || targetUser.departmentId || departments[0]?.id || '';
    const resolvedSyId = lineage?.studyYearId || '';

    setUserDeptId(resolvedDeptId);
    setUserStudyYearId(resolvedSyId);
    setUserBatchId(userBatchTargetId);
    setShowUserModal(true);
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    await fetch(`/api/admin/users/${userId}`, { method: 'DELETE' });
    loadAllData();
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubjError('');

    try {
      const targetDeptId = subjDeptId || departments[0]?.id;
      const targetDept = departments.find((d) => d.id === targetDeptId);
      const targetStudyYearId = subjStudyYearId || targetDept?.studyYears?.[0]?.id;

      const res = await fetch('/api/admin/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: subjCode,
          name: subjName,
          departmentId: targetDeptId,
          studyYearId: targetStudyYearId,
          semesterId: subjSemesterId || null,
          rubricId: subjRubricId || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create course');
      }

      setSubjCode('');
      setSubjName('');
      setSubjSemesterId('');
      setSubjError('');
      setShowSubjectModal(false);
      loadAllData();
    } catch (err: any) {
      setSubjError(err.message || 'Error creating course');
    }
  };

  const handleDeleteSubject = async (id: string) => {
    if (!confirm('Are you sure you want to delete this course?')) return;
    await fetch(`/api/admin/subjects?id=${id}`, { method: 'DELETE' });
    loadAllData();
  };

  const handleCreateAllocation = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/admin/allocations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subjectId: allocSubjId || subjects[0]?.id,
        batchId: allocBatchId || allBatches[0]?.id,
        facultyId: allocFacultyId || facultyUsers[0]?.id,
      }),
    });
    setShowAllocationModal(false);
    loadAllData();
  };

  const handleDeleteAllocation = async (allocId: string) => {
    if (!confirm('Remove this faculty in charge allocation?')) return;
    await fetch(`/api/admin/allocations?id=${allocId}`, { method: 'DELETE' });
    loadAllData();
  };

  const openCreateRubricModal = () => {
    setEditingRubricId(null);
    setRubricTitle('');
    setRubricMaxMarks('10');
    setRubricCriteria(DEFAULT_RUBRIC_CRITERIA.map((c) => ({ ...c })));
    setRubricError('');
    setShowRubricModal(true);
  };

  const openEditRubricModal = (r: any) => {
    let parsedCriteria: { category: string; marks: string | number }[] = [];
    try {
      const raw = JSON.parse(r.criteriaJson || '[]');
      if (Array.isArray(raw)) {
        parsedCriteria = raw.map((c: any) => ({
          category: String(c?.category || ''),
          marks: c?.marks ?? 0,
        }));
      }
    } catch {}
    if (parsedCriteria.length === 0) {
      parsedCriteria = [{ category: '', marks: 0 }];
    }
    setEditingRubricId(r.id);
    setRubricTitle(r.title || '');
    setRubricMaxMarks(String(r.maxMarks ?? 10));
    setRubricCriteria(parsedCriteria);
    setRubricError('');
    setShowRubricModal(true);
  };

  const handleSaveRubric = async (e: React.FormEvent) => {
    e.preventDefault();
    setRubricError('');

    const trimmedTitle = rubricTitle.trim() || 'Standard Practical Evaluation Rubric';
    const parsedMaxMarks = parseFloat(rubricMaxMarks);
    if (!Number.isFinite(parsedMaxMarks) || parsedMaxMarks <= 0) {
      setRubricError('Maximum marks must be greater than 0.');
      return;
    }

    const cleanedCriteria = rubricCriteria
      .map((c) => ({
        category: c.category.trim(),
        marks: parseFloat(String(c.marks)),
      }))
      .filter((c) => c.category.length > 0 || !Number.isNaN(c.marks));

    if (cleanedCriteria.length === 0) {
      setRubricError('Add at least one evaluation criterion.');
      return;
    }
    if (cleanedCriteria.some((c) => !c.category)) {
      setRubricError('Each evaluation criterion needs a category name.');
      return;
    }
    if (cleanedCriteria.some((c) => !Number.isFinite(c.marks) || c.marks < 0)) {
      setRubricError('Criterion marks must be 0 or greater.');
      return;
    }

    const res = await fetch('/api/admin/rubrics', {
      method: editingRubricId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...(editingRubricId ? { id: editingRubricId } : {}),
        title: trimmedTitle,
        maxMarks: parsedMaxMarks,
        criteria: cleanedCriteria,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      setRubricError(errData.error || 'Failed to save rubric.');
      return;
    }

    setEditingRubricId(null);
    setRubricTitle('');
    setRubricMaxMarks('10');
    setRubricCriteria(DEFAULT_RUBRIC_CRITERIA.map((c) => ({ ...c })));
    setRubricError('');
    setShowRubricModal(false);
    loadAllData();
  };

  const handleDeleteRubric = async (r: any) => {
    const linkedCount = r?._count?.subjects || 0;
    const msg =
      linkedCount > 0
        ? `This rubric is linked to ${linkedCount} course(s). Deleting it will unlink it from those courses. Continue?`
        : `Delete evaluation rubric "${r.title}"?`;
    if (!confirm(msg)) return;
    await fetch(`/api/admin/rubrics?id=${r.id}`, { method: 'DELETE' });
    loadAllData();
  };

  const handleCreateTimetableSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/admin/timetable', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        academicSessionId: ttSessionId || sessions[0]?.id,
        departmentId: ttDeptId || departments[0]?.id,
        studyYearId: ttStudyYearId || departments[0]?.studyYears[0]?.id,
        divisionId: ttDivId || departments[0]?.studyYears[0]?.divisions[0]?.id,
        batchId: ttBatchId || departments[0]?.studyYears[0]?.divisions[0]?.batches[0]?.id || allBatches[0]?.id,
        subjectId: ttSubjectId || subjects[0]?.id,
        facultyId: ttFacultyId || users.find((u) => u.role === 'FACULTY')?.id,
        dayOfWeek: ttDay,
        startTime: ttStart,
        endTime: ttEnd,
        roomNo: ttRoom,
      }),
    });
    setShowTimetableModal(false);
    loadAllData();
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-500 flex flex-col items-center justify-center gap-3 text-xs font-medium">
        <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <span>Loading Administration Portal...</span>
      </div>
    );
  }

  const currentSessionObj = sessions.find((s) => s.isCurrent) || sessions[0];
  const currentSession = currentSessionObj?.yearRange || '2026-2027';
  const activeSessionObj = sessions.find((s) => s.id === selectedSessionId) || currentSessionObj;

  const allStudyYears = departments.flatMap((d) => d.studyYears || []);
  const allSemesters = allStudyYears.flatMap((sy) => sy.semesters || []);
  const allDivisions = [
    ...allSemesters.flatMap((sem) => sem.divisions || []),
    ...allStudyYears.flatMap((sy) => sy.divisions || []),
  ].filter((div, idx, arr) => arr.findIndex((x) => x.id === div.id) === idx);
  const allBatches = allDivisions.flatMap((div) => div.batches || []);
  const facultyUsers = users.filter((u) => u.role === 'FACULTY');
  const studentUsers = users.filter((u) => u.role === 'STUDENT');

  const getStudentYear = (u: any): string => {
    const lineage = allBatchesWithLineage.find((b) => b.id === (u.batch?.id || u.batchId));
    const rawYear = lineage?.studyYearName || u.batch?.division?.studyYear?.name || u.batch?.division?.semester?.studyYear?.name;
    if (!rawYear) return 'UNALLOCATED';
    const y = rawYear.toUpperCase().trim();
    if (y.includes('FY') || y.includes('FIRST') || y.includes('1ST') || y === '1') return 'FY';
    if (y.includes('SY') || y.includes('SECOND') || y.includes('2ND') || y === '2') return 'SY';
    if (y.includes('TY') || y.includes('THIRD') || y.includes('3RD') || y === '3') return 'TY';
    if (y.includes('FINAL') || y.includes('LY') || y.includes('FOURTH') || y.includes('4TH') || y === '4' || y.includes('BE')) return 'LY';
    return y;
  };

  const getStudentDivision = (u: any): string => {
    const lineage = allBatchesWithLineage.find((b) => b.id === (u.batch?.id || u.batchId));
    return lineage?.divisionName || u.batch?.division?.name || 'Unassigned';
  };

  const filteredUsers = users.filter((u) => {
    if (userRoleFilter !== 'ALL' && u.role !== userRoleFilter) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.rollNo && u.rollNo.toLowerCase().includes(q)) || (u.employeeId && u.employeeId.toLowerCase().includes(q));
    }
    return true;
  });

  return (
    <SidebarLayout 
      user={user} 
      activeSession={currentSession}
      tabs={adminTabs}
      activeTab={activeTab}
      onTabChange={setActiveTab as any}
    >
      <div className="space-y-8">
        {/* Professional Executive Header */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 border border-purple-200/80 rounded-full text-purple-700 text-xs font-semibold">
                <Shield className="w-3.5 h-3.5" /> Institution Administration
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Academic Command Center
              </h1>
              <p className="text-slate-500 text-xs sm:text-sm max-w-2xl">
                Configure academic sessions, departmental hierarchies, course catalogs, faculty allocations, and timetable schedules.
              </p>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 text-center min-w-[90px]">
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Students</div>
                <div className="text-xl font-bold text-slate-900 mt-0.5">{studentUsers.length}</div>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 text-center min-w-[90px]">
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Faculty</div>
                <div className="text-xl font-bold text-slate-900 mt-0.5">{facultyUsers.length}</div>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 text-center min-w-[90px]">
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Courses</div>
                <div className="text-xl font-bold text-slate-900 mt-0.5">{subjects.length}</div>
              </div>
            </div>
          </div>
        </div>

        {/* TAB 1: ACADEMIC HIERARCHY */}
        {activeTab === 'hierarchy' && (
          <div className="space-y-6">
            {/* Top Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-indigo-600" /> Academic & Departmental Structure
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Hybrid Year & Semester model: Sessions, Departments, Classes (FY/SY/TY/Final), Semesters (1-8), Divisions, and Batches.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => openQuickAdd('department')}
                  className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-semibold transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Department
                </button>
                <button
                  onClick={() => setShowConfigModal(true)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-all shadow-xs flex items-center gap-2 cursor-pointer"
                >
                  <Settings2 className="w-4 h-4" /> Configure Academic Hierarchy
                </button>
              </div>
            </div>

            {/* Academic Session Selector & Hierarchy Stats Bar */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-indigo-600" />
                  <span className="text-xs font-bold text-slate-800">Academic Session:</span>
                </div>
                <select
                  value={selectedSessionId}
                  onChange={(e) => setSelectedSessionId(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
                >
                  {sessions.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.yearRange} {s.isCurrent ? '★ (Active)' : ''}
                    </option>
                  ))}
                </select>

                {activeSessionObj && !activeSessionObj.isCurrent && (
                  <button
                    onClick={() => handleSetCurrentSession(activeSessionObj.id)}
                    className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                    title="Set this session as the institution's active session"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Set as Active
                  </button>
                )}

                <button
                  onClick={() => openQuickAdd('session')}
                  className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-50 border border-slate-200 rounded-lg cursor-pointer"
                  title="Create New Academic Session"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>

                {sessions.length > 1 && activeSessionObj && !activeSessionObj.isCurrent && (
                  <button
                    onClick={() => handleDeleteHierarchy('academic-sessions', activeSessionObj.id, activeSessionObj.yearRange)}
                    className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg cursor-pointer"
                    title="Delete Selected Academic Session"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Hierarchy Summary Pills */}
              <div className="flex items-center gap-2 flex-wrap text-[11px]">
                <span className="px-2.5 py-1 bg-slate-100 text-slate-700 font-semibold rounded-lg">
                  {departments.length} Depts
                </span>
                <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200/80 font-semibold rounded-lg">
                  {allStudyYears.length} Classes
                </span>
                <span className="px-2.5 py-1 bg-violet-50 text-violet-700 border border-violet-200/80 font-semibold rounded-lg">
                  {allSemesters.length} Semesters
                </span>
                <span className="px-2.5 py-1 bg-sky-50 text-sky-700 border border-sky-200/80 font-semibold rounded-lg">
                  {allDivisions.length} Divisions
                </span>
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-semibold rounded-lg">
                  {allBatches.length} Batches
                </span>
              </div>
            </div>

            {/* Department Cards Grid */}
            <div className="space-y-6">
              {departments.length === 0 ? (
                <div className="p-12 text-center bg-white border border-slate-200/90 rounded-2xl text-slate-400 text-xs">
                  No departments created yet. Click "Add Department" to start configuring your institution.
                </div>
              ) : (
                departments.map((dept) => {
                  const deptStudyYears = (dept.studyYears || []).filter(
                    (sy: any) => !activeSessionObj || sy.academicSessionId === activeSessionObj.id
                  );

                  return (
                    <div key={dept.id} className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-6 shadow-2xs hover:shadow-md transition-all">
                      {/* Department Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-4 gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 bg-indigo-50 border border-indigo-200/80 rounded-xl flex items-center justify-center text-indigo-700 font-bold text-xs font-mono shadow-2xs">
                            {dept.code}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-bold text-slate-900">{dept.name}</h3>
                              <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-[10px] font-mono font-semibold">
                                {dept.code}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {dept.subjects?.length || 0} Courses • {deptStudyYears.length} Classes configured for {activeSessionObj?.yearRange}
                            </p>
                          </div>
                        </div>

                        {/* Dept Actions */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            onClick={() => openQuickAdd('class', { deptId: dept.id })}
                            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" /> Add Class
                          </button>
                          <button
                            onClick={() => handleEditEntity('departments', dept)}
                            className="p-2 text-slate-400 hover:text-indigo-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl cursor-pointer"
                            title="Edit Department"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteHierarchy('departments', dept.id, dept.name)}
                            className="p-2 text-slate-400 hover:text-rose-600 bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-xl cursor-pointer"
                            title="Delete Department"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Study Years (Classes) inside Department */}
                      {deptStudyYears.length === 0 ? (
                        <div className="p-6 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
                          No classes configured for {dept.name} in this session.
                          <button
                            onClick={() => openQuickAdd('class', { deptId: dept.id })}
                            className="text-indigo-600 hover:underline font-semibold ml-1 cursor-pointer"
                          >
                            Add a Class
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-5">
                          {deptStudyYears.map((sy: any) => {
                            const sySemesters = (sy.semesters || []).slice().sort((a: any, b: any) => a.number - b.number);
                            return (
                              <div key={sy.id} className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-5 space-y-4">
                                {/* Study Year Header */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200/70 pb-3 gap-2">
                                  <div className="flex items-center gap-2.5">
                                    <span className="px-3 py-1 bg-indigo-600 text-white font-bold text-xs rounded-lg shadow-2xs">
                                      Class: {sy.name}
                                    </span>
                                    <span className="text-xs text-slate-500 font-medium">
                                      {sySemesters.length} Semesters
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    <button
                                      onClick={() => openQuickAdd('semester', { deptId: dept.id, studyYearId: sy.id })}
                                      className="px-2.5 py-1 bg-white hover:bg-indigo-50 text-indigo-700 border border-slate-200 rounded-lg text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                                      title="Add Semester to this class"
                                    >
                                      <Plus className="w-3 h-3" /> Add Semester
                                    </button>
                                    <button
                                      onClick={() => handleEditEntity('study-years', sy)}
                                      className="p-1.5 text-slate-400 hover:text-indigo-600 bg-white border border-slate-200 rounded-lg cursor-pointer"
                                      title="Edit Class"
                                    >
                                      <Edit className="w-3 h-3" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteHierarchy('study-years', sy.id, `Class ${sy.name}`)}
                                      className="p-1.5 text-slate-400 hover:text-rose-600 bg-white border border-slate-200 hover:border-rose-200 rounded-lg cursor-pointer"
                                      title="Delete Class"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>

                                {/* Semesters Grid */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                  {sySemesters.length === 0 ? (
                                    <div className="p-4 text-xs text-slate-400 italic bg-white border border-slate-200 rounded-xl">
                                      No semesters configured for this class.
                                    </div>
                                  ) : (
                                    sySemesters.map((sem: any) => {
                                      const semDivs = (sem.divisions || []);
                                      const semCourses = (dept.subjects || []).filter((s: any) => s.semesterId === sem.id);

                                      return (
                                        <div key={sem.id} className="bg-white border border-slate-200/90 rounded-xl p-4 space-y-3.5 shadow-2xs">
                                          {/* Semester Header */}
                                          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                                            <div className="flex items-center gap-2">
                                              <span className="px-2.5 py-0.5 bg-violet-50 border border-violet-200 text-violet-700 font-bold text-xs rounded-md">
                                                {sem.name || `Semester ${sem.number}`}
                                              </span>
                                              {semCourses.length > 0 && (
                                                <span className="px-2 py-0.5 bg-slate-50 border border-slate-200 text-slate-600 text-[10px] font-semibold rounded-md">
                                                  {semCourses.length} Courses
                                                </span>
                                              )}
                                            </div>

                                            <div className="flex items-center gap-1.5">
                                              <button
                                                onClick={() => openQuickAdd('division', { deptId: dept.id, studyYearId: sy.id, semesterId: sem.id })}
                                                className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-md text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                                                title="Add Division to this semester"
                                              >
                                                <Plus className="w-3 h-3" /> Add Div
                                              </button>
                                              <button
                                                onClick={() => handleDeleteHierarchy('semesters', sem.id, sem.name)}
                                                className="p-1 text-slate-300 hover:text-rose-600 cursor-pointer"
                                                title="Delete Semester"
                                              >
                                                <Trash2 className="w-3 h-3" />
                                              </button>
                                            </div>
                                          </div>

                                          {/* Divisions List */}
                                          <div className="space-y-2.5">
                                            {semDivs.length === 0 ? (
                                              <div className="text-[11px] text-slate-400 italic py-1">
                                                No divisions in this semester.
                                              </div>
                                            ) : (
                                              semDivs.map((div: any) => (
                                                <div key={div.id} className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-3 space-y-2">
                                                  <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                                                    <div className="flex items-center gap-1.5">
                                                      <span className="text-slate-900 font-bold">{div.name}</span>
                                                      <button
                                                        onClick={() => handleEditEntity('divisions', div)}
                                                        className="text-slate-400 hover:text-indigo-600 cursor-pointer"
                                                        title="Edit Division"
                                                      >
                                                        <Edit className="w-3 h-3" />
                                                      </button>
                                                      <button
                                                        onClick={() => handleDeleteHierarchy('divisions', div.id, div.name)}
                                                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                                        title="Delete Division"
                                                      >
                                                        <Trash2 className="w-3 h-3" />
                                                      </button>
                                                    </div>

                                                    <button
                                                      onClick={() => openQuickAdd('batch', { deptId: dept.id, studyYearId: sy.id, semesterId: sem.id, divisionId: div.id })}
                                                      className="px-2 py-0.5 bg-white border border-slate-200 hover:border-indigo-300 text-slate-700 hover:text-indigo-700 rounded-md text-[10px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                                                      title="Add Batch to this division"
                                                    >
                                                      <Plus className="w-2.5 h-2.5" /> Add Batch
                                                    </button>
                                                  </div>

                                                  {/* Batches Chips */}
                                                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                                                    {(div.batches || []).length === 0 ? (
                                                      <span className="text-[10px] text-slate-400 italic">No batches yet.</span>
                                                    ) : (
                                                      (div.batches || []).map((batch: any) => (
                                                        <span
                                                          key={batch.id}
                                                          className="group px-2.5 py-1 bg-white border border-slate-200 text-slate-800 text-[11px] font-medium rounded-lg flex items-center gap-1.5 shadow-2xs"
                                                        >
                                                          <span>{batch.name}</span>
                                                          <button
                                                            onClick={() => handleEditEntity('batches', batch)}
                                                            className="opacity-40 group-hover:opacity-100 hover:text-indigo-600 transition-opacity cursor-pointer"
                                                            title="Edit Batch"
                                                          >
                                                            <Edit className="w-2.5 h-2.5" />
                                                          </button>
                                                          <button
                                                            onClick={() => handleDeleteHierarchy('batches', batch.id, batch.name)}
                                                            className="opacity-40 group-hover:opacity-100 hover:text-rose-600 transition-opacity cursor-pointer font-bold ml-0.5"
                                                            title="Delete Batch"
                                                          >
                                                            ×
                                                          </button>
                                                        </span>
                                                      ))
                                                    )}
                                                  </div>
                                                </div>
                                              ))
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 2: USER DIRECTORY */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-indigo-600" /> User Directory & Accounts
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Manage and provision Students, Faculty, and Admin accounts.</p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => { setImportType('students'); setShowImportModal(true); }}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition-all shadow-xs flex items-center gap-2 cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4" /> Bulk Import
                </button>
                <button
                  onClick={openCreateUserModal}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-all shadow-xs flex items-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" /> Add User
                </button>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, email, roll no, or ID..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-500">Filter:</label>
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value as any)}
                  className="px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                >
                  <option value="ALL">All Roles</option>
                  <option value="FACULTY">Faculty Only</option>
                  <option value="STUDENT">Students Only</option>
                  <option value="ADMIN">Admins Only</option>
                </select>
              </div>
            </div>

            {/* FACULTY TABLE */}
            {(userRoleFilter === 'ALL' || userRoleFilter === 'FACULTY') && (() => {
              const facultyList = filteredUsers.filter((u: any) => u.role === 'FACULTY');
              return (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-emerald-600" /> Faculty Members
                    <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold rounded-full ml-1">{facultyList.length}</span>
                  </h3>
                  <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-700">
                        <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                          <tr>
                            <th className="py-3 px-4">Faculty Member</th>
                            <th className="py-3 px-4">Employee ID</th>
                            <th className="py-3 px-4">Department</th>
                            <th className="py-3 px-4">Allocated Courses</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {facultyList.length === 0 ? (
                            <tr><td colSpan={5} className="py-8 text-center text-slate-400 italic">No faculty members found.</td></tr>
                          ) : (
                            facultyList.map((u: any) => {
                              const facultyAllocations = allocations.filter(
                                (a: any) => a.facultyId === u.id || a.faculty?.id === u.id
                              );
                              return (
                                <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                                  <td className="py-3 px-4">
                                    <div className="font-semibold text-slate-900">{u.name}</div>
                                    <div className="text-[11px] text-slate-400 font-mono">{u.email}</div>
                                  </td>
                                  <td className="py-3 px-4 font-mono text-slate-600">{u.employeeId || '—'}</td>
                                  <td className="py-3 px-4 text-slate-600">{u.department?.name || u.department?.code || '—'}</td>
                                  <td className="py-3 px-4">
                                    {facultyAllocations.length === 0 ? (
                                      <span className="text-slate-400 italic text-[11px]">Not yet allocated</span>
                                    ) : (
                                      <div className="flex flex-wrap gap-1.5">
                                        {facultyAllocations.map((a: any) => (
                                          <span key={a.id} className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-semibold rounded-md">
                                            {a.subject?.name || a.subject?.code} → {a.batch?.name}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-3 px-4 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button onClick={() => openEditUserModal(u)} className="p-1.5 bg-slate-50 hover:bg-indigo-50 text-indigo-600 rounded-lg border border-slate-200 cursor-pointer" title="Edit"><Edit className="w-3.5 h-3.5" /></button>
                                      <button onClick={() => handleDeleteUser(u.id)} className="p-1.5 bg-slate-50 hover:bg-rose-50 text-rose-600 rounded-lg border border-slate-200 cursor-pointer" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* STUDENT TABLE WITH YEAR-WISE & DIVISION-WISE FILTERS + SEARCH */}
            {(userRoleFilter === 'ALL' || userRoleFilter === 'STUDENT') && (() => {
              const allStudentUsers = users.filter((u: any) => u.role === 'STUDENT');
              const fyCount = allStudentUsers.filter((u: any) => getStudentYear(u) === 'FY').length;
              const syCount = allStudentUsers.filter((u: any) => getStudentYear(u) === 'SY').length;
              const tyCount = allStudentUsers.filter((u: any) => getStudentYear(u) === 'TY').length;
              const lyCount = allStudentUsers.filter((u: any) => getStudentYear(u) === 'LY').length;
              const unallocCount = allStudentUsers.filter((u: any) => getStudentYear(u) === 'UNALLOCATED').length;

              const yearFilteredStudents = allStudentUsers.filter((u: any) => {
                if (studentYearFilter === 'ALL') return true;
                return getStudentYear(u) === studentYearFilter;
              });

              const availableDivs = Array.from(
                new Set(yearFilteredStudents.map((u: any) => getStudentDivision(u)))
              ).filter(Boolean).sort();

              const finalStudentList = yearFilteredStudents.filter((u: any) => {
                if (studentDivFilter !== 'ALL') {
                  if (getStudentDivision(u) !== studentDivFilter) return false;
                }
                if (studentSearch.trim() !== '') {
                  const q = studentSearch.toLowerCase();
                  const matchName = u.name?.toLowerCase().includes(q);
                  const matchEmail = u.email?.toLowerCase().includes(q);
                  const matchRoll = u.rollNo ? u.rollNo.toLowerCase().includes(q) : false;
                  const matchBatch = u.batch?.name ? u.batch.name.toLowerCase().includes(q) : false;
                  const matchDept = u.department?.name ? u.department.name.toLowerCase().includes(q) : false;
                  if (!matchName && !matchEmail && !matchRoll && !matchBatch && !matchDept) return false;
                }
                return true;
              });

              return (
                <div className="space-y-3">
                  {/* Top Bar with Header & Dedicated Search Input */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs">
                    <div>
                      <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-indigo-600" /> Students Directory
                        <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-bold rounded-full ml-1">
                          {finalStudentList.length} of {allStudentUsers.length} Students
                        </span>
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Filter student cohorts year-wise (FY, SY, TY, Final Year) and division-wise with batch allocation controls.
                      </p>
                    </div>

                    <div className="relative w-full md:w-80">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={studentSearch}
                        onChange={(e) => setStudentSearch(e.target.value)}
                        placeholder="Search student name, roll no, batch..."
                        className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:border-indigo-400 focus:outline-none transition-colors"
                      />
                      {studentSearch && (
                        <button
                          onClick={() => setStudentSearch('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer p-0.5"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Year-Wise Tabs Filter */}
                  <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/80">
                    {[
                      { id: 'ALL', label: 'All Years', count: allStudentUsers.length },
                      { id: 'FY', label: 'First Year (FY)', count: fyCount },
                      { id: 'SY', label: 'Second Year (SY)', count: syCount },
                      { id: 'TY', label: 'Third Year (TY)', count: tyCount },
                      { id: 'LY', label: 'Final Year (LY)', count: lyCount },
                      { id: 'UNALLOCATED', label: 'Unassigned', count: unallocCount },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setStudentYearFilter(tab.id);
                          setStudentDivFilter('ALL');
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                          studentYearFilter === tab.id
                            ? 'bg-white text-indigo-700 shadow-xs border border-slate-200/80'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                        }`}
                      >
                        {tab.label}
                        <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                          studentYearFilter === tab.id
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'bg-slate-200/80 text-slate-600'
                        }`}>
                          {tab.count}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Division-Wise Sub-Pills */}
                  {availableDivs.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 px-1 text-xs">
                      <span className="text-slate-500 font-medium flex items-center gap-1 text-[11px]">
                        <Filter className="w-3 h-3 text-slate-400" /> Division:
                      </span>
                      <button
                        onClick={() => setStudentDivFilter('ALL')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                          studentDivFilter === 'ALL'
                            ? 'bg-indigo-600 text-white shadow-2xs'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        All Divisions ({yearFilteredStudents.length})
                      </button>
                      {availableDivs.map((divName: any) => {
                        const countInDiv = yearFilteredStudents.filter(
                          (u: any) => getStudentDivision(u) === divName
                        ).length;
                        return (
                          <button
                            key={divName}
                            onClick={() => setStudentDivFilter(divName)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                              studentDivFilter === divName
                                ? 'bg-indigo-600 text-white shadow-2xs'
                                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {divName} ({countInDiv})
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Student Table */}
                  <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-700">
                        <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                          <tr>
                            <th className="py-3 px-4">Student</th>
                            <th className="py-3 px-4">Roll No</th>
                            <th className="py-3 px-4">Department</th>
                            <th className="py-3 px-4">Class & Division</th>
                            <th className="py-3 px-4">Allocated Batch</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {finalStudentList.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="py-12 text-center space-y-2">
                                <div className="text-slate-400 font-medium text-xs">No students match the selected filter criteria.</div>
                                {(studentSearch || studentYearFilter !== 'ALL' || studentDivFilter !== 'ALL') && (
                                  <button
                                    onClick={() => {
                                      setStudentSearch('');
                                      setStudentYearFilter('ALL');
                                      setStudentDivFilter('ALL');
                                    }}
                                    className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-lg hover:bg-indigo-100 cursor-pointer inline-flex items-center gap-1"
                                  >
                                    Reset Filters
                                  </button>
                                )}
                              </td>
                            </tr>
                          ) : (
                            finalStudentList.map((u: any) => {
                              const sYear = getStudentYear(u);
                              const sDiv = getStudentDivision(u);
                              return (
                                <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                                  <td className="py-3 px-4">
                                    <div className="font-semibold text-slate-900">{u.name}</div>
                                    <div className="text-[11px] text-slate-400 font-mono">{u.email}</div>
                                  </td>
                                  <td className="py-3 px-4">
                                    <span className="font-mono text-slate-700 font-semibold px-2 py-0.5 bg-slate-100 rounded-md">
                                      {u.rollNo || '—'}
                                    </span>
                                  </td>
                                  <td className="py-3 px-4 text-slate-600 font-medium">
                                    {u.department?.code || u.department?.name || '—'}
                                  </td>
                                  <td className="py-3 px-4">
                                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${
                                      sYear !== 'UNALLOCATED'
                                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                                        : 'bg-slate-100 text-slate-500 border-slate-200'
                                    }`}>
                                      {sYear !== 'UNALLOCATED' ? `${sYear} • ${sDiv}` : 'Unassigned Class'}
                                    </span>
                                  </td>
                                  <td className="py-3 px-4">
                                    {u.batch ? (
                                      <div className="flex items-center gap-1.5">
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-semibold rounded-md">
                                          {u.batch.name}
                                        </span>
                                        <button
                                          onClick={() => openEditUserModal(u)}
                                          className="text-[10px] text-slate-400 hover:text-indigo-600 underline cursor-pointer"
                                          title="Change Batch"
                                        >
                                          Change
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        onClick={() => openEditUserModal(u)}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-[10px] font-semibold rounded-md cursor-pointer transition-colors"
                                      >
                                        + Allocate Batch
                                      </button>
                                    )}
                                  </td>
                                  <td className="py-3 px-4 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button
                                        onClick={() => openEditUserModal(u)}
                                        className="p-1.5 bg-slate-50 hover:bg-indigo-50 text-indigo-600 rounded-lg border border-slate-200 cursor-pointer"
                                        title="Edit Student"
                                      >
                                        <Edit className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteUser(u.id)}
                                        className="p-1.5 bg-slate-50 hover:bg-rose-50 text-rose-600 rounded-lg border border-slate-200 cursor-pointer"
                                        title="Delete Student"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* ADMIN TABLE */}
            {userRoleFilter === 'ADMIN' && (() => {
              const adminList = filteredUsers.filter((u: any) => u.role === 'ADMIN');
              return (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-purple-600" /> Administrators
                  </h3>
                  <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                        <tr>
                          <th className="py-3 px-4">Admin</th>
                          <th className="py-3 px-4">Email</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {adminList.map((u: any) => (
                          <tr key={u.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4 font-semibold text-slate-900">{u.name}</td>
                            <td className="py-3 px-4 text-slate-500 font-mono">{u.email}</td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button onClick={() => openEditUserModal(u)} className="p-1.5 bg-slate-50 hover:bg-indigo-50 text-indigo-600 rounded-lg border border-slate-200 cursor-pointer"><Edit className="w-3.5 h-3.5" /></button>
                                <button onClick={() => handleDeleteUser(u.id)} className="p-1.5 bg-slate-50 hover:bg-rose-50 text-rose-600 rounded-lg border border-slate-200 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 3: SUBJECTS */}
        {activeTab === 'subjects' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-indigo-600" /> Course Catalog
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Manage institutional subjects and linked evaluation rubrics.</p>
              </div>
              <button
                onClick={() => {
                  setSubjCode('');
                  setSubjName('');
                  setSubjError('');
                  const firstDept = departments[0];
                  setSubjDeptId(firstDept?.id || '');
                  setSubjStudyYearId(firstDept?.studyYears?.[0]?.id || '');
                  setSubjSemesterId(firstDept?.studyYears?.[0]?.semesters?.[0]?.id || '');
                  setSubjRubricId(rubrics[0]?.id || '');
                  setShowSubjectModal(true);
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Create Course
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {subjects.length === 0 ? (
                <div className="col-span-3 p-12 text-center bg-white border border-slate-200/90 rounded-2xl text-slate-400 text-xs">
                  No courses created yet. Click "Create Course" to add your first syllabus course.
                </div>
              ) : (
                subjects.map((s) => (
                  <div key={s.id} className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-2xs hover:shadow-md transition-all">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-mono font-bold rounded-lg">
                        {s.code}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-500 font-medium">
                          {s.department?.code || 'CSE'} {s.studyYear?.name ? `• ${s.studyYear.name}` : ''} {s.semester?.name ? `• ${s.semester.name}` : ''}
                        </span>
                        <button
                          onClick={() => handleDeleteSubject(s.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                          title="Delete Course"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{s.name}</h3>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Evaluation Rubric:</span>
                      <span className="font-semibold text-slate-800">{s.rubric?.title || 'Standard Rubric'}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 4: FACULTY ALLOCATIONS */}
        {activeTab === 'allocations' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-emerald-600" /> Course & Faculty Allocations
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Assign Faculty in Charge to specific Courses and Student Batches.</p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => { setImportType('allocations'); setShowImportModal(true); }}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-2 cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4" /> Import Allocations
                </button>
                <button
                  onClick={() => setShowAllocationModal(true)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Allocate Faculty
                </button>
              </div>
            </div>

            <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3.5 px-5">Course</th>
                      <th className="py-3.5 px-5">Allocated Batch</th>
                      <th className="py-3.5 px-5">Faculty in Charge</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {allocations.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-slate-400 italic">
                          No faculty allocations created yet. Click "Allocate Faculty" to assign.
                        </td>
                      </tr>
                    ) : (
                      allocations.map((a) => (
                        <tr key={a.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-5">
                            <div className="font-semibold text-slate-900">{a.subject?.name}</div>
                            <div className="text-[11px] text-indigo-600 font-mono font-semibold">{a.subject?.code}</div>
                          </td>
                          <td className="py-3.5 px-5">
                            <span className="px-2.5 py-1 bg-slate-50 border border-slate-200 text-slate-800 font-medium rounded-lg">
                              {a.batch?.name}{a.batch?.division?.name ? ` (${a.batch.division.name})` : ''}
                            </span>
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="font-semibold text-slate-900">{a.faculty?.name}</div>
                            <div className="text-[11px] text-slate-400 font-mono">{a.faculty?.email}</div>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <button
                              onClick={() => handleDeleteAllocation(a.id)}
                              className="px-3 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                            >
                              Unallocate
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: TIMETABLE */}
        {activeTab === 'timetable' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-indigo-600" /> Master Timetable Slots
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Scheduled practical lab hours across all divisions and rooms.</p>
              </div>

              <button
                onClick={() => setShowTimetableModal(true)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Timetable Slot
              </button>
            </div>

            <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3.5 px-5">Day</th>
                      <th className="py-3.5 px-5">Time Window</th>
                      <th className="py-3.5 px-5">Course</th>
                      <th className="py-3.5 px-5">Batch</th>
                      <th className="py-3.5 px-5">Faculty</th>
                      <th className="py-3.5 px-5">Room</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {timetableSlots.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400 italic">
                          No timetable slots created. Click "Add Timetable Slot" to schedule.
                        </td>
                      </tr>
                    ) : (
                      timetableSlots.map((slot) => (
                        <tr key={slot.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-5 font-bold text-indigo-600">{slot.dayOfWeek}</td>
                          <td className="py-3.5 px-5 font-mono text-slate-600">
                            {slot.startTime} – {slot.endTime}
                          </td>
                          <td className="py-3.5 px-5 font-semibold text-slate-900">{slot.subject?.name}</td>
                          <td className="py-3.5 px-5">{slot.batch?.name}</td>
                          <td className="py-3.5 px-5">{slot.faculty?.name}</td>
                          <td className="py-3.5 px-5 font-medium text-emerald-700">{slot.roomNo}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: RUBRICS */}
        {activeTab === 'rubrics' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-indigo-600" /> Evaluation Rubrics
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Evaluation criteria, category breakdowns, and marks weighting.</p>
              </div>

              <button
                onClick={openCreateRubricModal}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Create Rubric
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {rubrics.length === 0 ? (
                <div className="col-span-2 p-12 text-center bg-white border border-slate-200/90 rounded-2xl text-slate-400 text-xs">
                  No evaluation rubrics created yet. Click &quot;Create Rubric&quot; to define grading criteria.
                </div>
              ) : (
                rubrics.map((r) => {
                  let criteria: any[] = [];
                  try {
                    criteria = JSON.parse(r.criteriaJson);
                  } catch {}
                  return (
                    <div key={r.id} className="bg-white border border-slate-200/90 rounded-2xl p-6 space-y-4 shadow-2xs hover:shadow-md transition-all">
                      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-slate-900 truncate">{r.title}</h3>
                          {r._count?.subjects > 0 && (
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Used by {r._count.subjects} course{r._count.subjects === 1 ? '' : 's'}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="px-2.5 py-1 bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold text-xs rounded-lg font-mono">
                            Max Marks: {r.maxMarks}
                          </span>
                          <button
                            type="button"
                            onClick={() => openEditRubricModal(r)}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                            title="Edit Rubric"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRubric(r)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete Rubric"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {criteria.map((c: any, idx: number) => (
                          <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl text-xs">
                            <span className="text-slate-700 font-medium">{c.category}</span>
                            <span className="font-semibold text-emerald-700">{c.marks} Marks</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 7: SYSTEM ANALYTICS & PRACTICAL SESSION TELEMETRY */}
        {activeTab === 'analytics' && (() => {
          const liveSessionsCount = analyticsSessions.filter((s) => s.status === 'ACTIVE').length;
          const completedSessionsCount = analyticsSessions.filter((s) => s.status === 'COMPLETED').length;

          const filteredAnalyticsSessions = analyticsSessions.filter((sess) => {
            if (analyticsStatusFilter === 'ACTIVE' && sess.status !== 'ACTIVE') return false;
            if (analyticsStatusFilter === 'COMPLETED' && sess.status !== 'COMPLETED') return false;
            if (analyticsSearchQuery.trim() !== '') {
              const q = analyticsSearchQuery.toLowerCase();
              const matchSubject = sess.subjectName?.toLowerCase().includes(q) || sess.subjectCode?.toLowerCase().includes(q);
              const matchExp = sess.experimentTitle?.toLowerCase().includes(q);
              const matchFaculty = sess.facultyName?.toLowerCase().includes(q);
              const matchBatch = sess.batchName?.toLowerCase().includes(q);
              if (!matchSubject && !matchExp && !matchFaculty && !matchBatch) return false;
            }
            return true;
          });

          return (
            <div className="space-y-6">
              {/* Header & Refresh */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200/90 rounded-3xl p-6 shadow-2xs">
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-indigo-600" /> System Analytics & Practical Lab Telemetry
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Live institutional tracking of every practical lab session performed, student attendance, code execution, and completion.
                  </p>
                </div>
                <button
                  onClick={() => loadAllData()}
                  className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold border border-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                >
                  <TrendingUp className="w-3.5 h-3.5 text-indigo-600" /> Refresh Telemetry
                </button>
              </div>

              {/* 4 Summary KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-1">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total Practical Labs</div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">{analytics?.totalSessions || analyticsSessions.length}</div>
                  <div className="text-[11px] text-slate-500">Conducted across departments</div>
                </div>

                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-1">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Student Attendances</div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600">{analytics?.totalAttendances || 0}</div>
                  <div className="text-[11px] text-slate-500">Verified student check-ins</div>
                </div>

                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-1">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Active Labs Live</div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 flex items-center gap-2">
                    {liveSessionsCount}
                    {liveSessionsCount > 0 && <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />}
                  </div>
                  <div className="text-[11px] text-slate-500">Running right now</div>
                </div>

                <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-1">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Code Runs & Attempts</div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-purple-600">{analytics?.totalAttempts || 0}</div>
                  <div className="text-[11px] text-slate-500">{analytics?.totalSubmissions || 0} Final submissions</div>
                </div>
              </div>

              {/* Practical Sessions Audit Section */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Code2 className="w-4 h-4 text-indigo-600" /> Practical Sessions Audit Log
                      <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-bold rounded-full ml-1">
                        {filteredAnalyticsSessions.length} Sessions
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Detailed attendance and code-writing execution records for every scheduled laboratory.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Status Filter */}
                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                      {[
                        { id: 'ALL', label: 'All', count: analyticsSessions.length },
                        { id: 'ACTIVE', label: 'Live Now', count: liveSessionsCount },
                        { id: 'COMPLETED', label: 'Completed', count: completedSessionsCount },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setAnalyticsStatusFilter(tab.id as any)}
                          className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                            analyticsStatusFilter === tab.id
                              ? 'bg-white text-indigo-700 shadow-2xs font-bold'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {tab.label} ({tab.count})
                        </button>
                      ))}
                    </div>

                    {/* Search */}
                    <div className="relative w-full sm:w-64">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={analyticsSearchQuery}
                        onChange={(e) => setAnalyticsSearchQuery(e.target.value)}
                        placeholder="Search experiment, subject, faculty..."
                        className="w-full pl-8 pr-7 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none"
                      />
                      {analyticsSearchQuery && (
                        <button onClick={() => setAnalyticsSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400">
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Sessions Table */}
                <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                        <tr>
                          <th className="py-3 px-4">Practical Experiment</th>
                          <th className="py-3 px-4">Faculty In Charge</th>
                          <th className="py-3 px-4">Schedule & Status</th>
                          <th className="py-3 px-4">Attendance</th>
                          <th className="py-3 px-4">Code Activity</th>
                          <th className="py-3 px-4">Submissions</th>
                          <th className="py-3 px-4 text-right">Audit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredAnalyticsSessions.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="py-12 text-center text-slate-400 italic">
                              No practical sessions match the selected query.
                            </td>
                          </tr>
                        ) : (
                          filteredAnalyticsSessions.map((sess) => (
                            <tr key={sess.id} className="hover:bg-slate-50/70 transition-colors">
                              <td className="py-3 px-4">
                                <div className="font-semibold text-slate-900">{sess.experimentTitle || 'Practical Lab'}</div>
                                <div className="text-[11px] text-slate-500">
                                  {sess.subjectCode} — {sess.subjectName}
                                </div>
                                <div className="flex items-center gap-1 mt-0.5">
                                  <span className="px-2 py-0.2 bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-semibold rounded">
                                    {sess.batchName} {sess.divisionName ? `• ${sess.divisionName}` : ''}
                                  </span>
                                </div>
                              </td>

                              <td className="py-3 px-4">
                                <div className="font-semibold text-slate-800">{sess.facultyName}</div>
                                <div className="text-[11px] text-slate-400 font-mono">{sess.facultyEmail}</div>
                              </td>

                              <td className="py-3 px-4">
                                <div className="font-mono text-slate-600 text-[11px]">
                                  {new Date(sess.startTime).toLocaleDateString([], { month: 'short', day: 'numeric' })}{' '}
                                  {new Date(sess.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border mt-0.5 ${
                                  sess.status === 'ACTIVE'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 animate-pulse'
                                    : sess.status === 'COMPLETED'
                                    ? 'bg-slate-100 text-slate-600 border-slate-200'
                                    : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                }`}>
                                  {sess.status === 'ACTIVE' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                                  {sess.status}
                                </span>
                              </td>

                              <td className="py-3 px-4">
                                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                  <Users className="w-3.5 h-3.5 text-indigo-600" />
                                  {sess.totalPresent} Students Present
                                </div>
                                <div className="text-[11px] text-slate-400">Verified in session</div>
                              </td>

                              <td className="py-3 px-4">
                                <div className="font-bold text-purple-700 flex items-center gap-1.5">
                                  <Code2 className="w-3.5 h-3.5" />
                                  {sess.totalCodeWriters} Wrote Code
                                </div>
                                <div className="text-[11px] text-slate-500 font-mono">{sess.totalAttempts} executions</div>
                              </td>

                              <td className="py-3 px-4">
                                <div className="font-bold text-emerald-700 flex items-center gap-1.5">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  {sess.totalSubmissions} Submitted
                                </div>
                                <div className="text-[11px] text-slate-400">Final evaluation</div>
                              </td>

                              <td className="py-3 px-4 text-right">
                                <button
                                  onClick={() => setSelectedAnalyticsSession(sess)}
                                  className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-semibold border border-indigo-200 cursor-pointer inline-flex items-center gap-1 transition-colors"
                                >
                                  <Eye className="w-3.5 h-3.5" /> Audit Details
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* DETAILED SESSION AUDIT MODAL */}
              {selectedAnalyticsSession && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                  <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 max-w-4xl w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl">
                    <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                      <div>
                        <div className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-md text-[10px] font-bold">
                          Practical Lab Audit
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mt-1">
                          {selectedAnalyticsSession.experimentTitle}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {selectedAnalyticsSession.subjectCode} — {selectedAnalyticsSession.subjectName} • Faculty: {selectedAnalyticsSession.facultyName} • Batch: {selectedAnalyticsSession.batchName}
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedAnalyticsSession(null)}
                        className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Quick Session KPIs */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl">
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Total Present</div>
                        <div className="text-xl font-extrabold text-slate-900">{selectedAnalyticsSession.totalPresent}</div>
                      </div>
                      <div className="p-3 bg-purple-50/70 border border-purple-200/80 rounded-xl">
                        <div className="text-[10px] text-purple-600 uppercase font-bold">Wrote Code</div>
                        <div className="text-xl font-extrabold text-purple-800">{selectedAnalyticsSession.totalCodeWriters}</div>
                      </div>
                      <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-xl">
                        <div className="text-[10px] text-emerald-600 uppercase font-bold">Passed All Tests</div>
                        <div className="text-xl font-extrabold text-emerald-800">
                          {selectedAnalyticsSession.students.filter((s: any) => s.hasPassed).length}
                        </div>
                      </div>
                      <div className="p-3 bg-indigo-50/70 border border-indigo-200/80 rounded-xl">
                        <div className="text-[10px] text-indigo-600 uppercase font-bold">Submissions</div>
                        <div className="text-xl font-extrabold text-indigo-800">{selectedAnalyticsSession.totalSubmissions}</div>
                      </div>
                    </div>

                    {/* Student Breakdown Table */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Student-by-Student Attendance & Code Execution Ledger ({selectedAnalyticsSession.students.length} Students)
                      </h4>

                      <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <table className="w-full text-left text-xs text-slate-700">
                          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px]">
                            <tr>
                              <th className="py-2.5 px-3">Student</th>
                              <th className="py-2.5 px-3">Roll No</th>
                              <th className="py-2.5 px-3">Joined At</th>
                              <th className="py-2.5 px-3">Code Execution</th>
                              <th className="py-2.5 px-3">Anti-Cheat Tab Violations</th>
                              <th className="py-2.5 px-3 text-right">Final Submission</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {selectedAnalyticsSession.students.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="py-8 text-center text-slate-400 italic text-xs">
                                  No student attendance check-ins recorded for this session.
                                </td>
                              </tr>
                            ) : (
                              selectedAnalyticsSession.students.map((st: any) => (
                                <tr key={st.id} className="hover:bg-slate-50/60">
                                  <td className="py-2.5 px-3 font-semibold text-slate-900">
                                    {st.name}
                                    <div className="text-[10px] text-slate-400 font-mono">{st.email}</div>
                                  </td>

                                  <td className="py-2.5 px-3 font-mono font-semibold text-slate-700">
                                    {st.rollNo || '—'}
                                  </td>

                                  <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">
                                    {new Date(st.joinedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </td>

                                  <td className="py-2.5 px-3">
                                    {st.wroteCode ? (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                                        <Code2 className="w-3 h-3" /> Wrote Code ({st.attemptCount} runs)
                                      </span>
                                    ) : (
                                      <span className="text-slate-400 italic text-[11px]">No code executed</span>
                                    )}
                                  </td>

                                  <td className="py-2.5 px-3">
                                    {st.tabSwitchCount >= 3 || st.isLocked ? (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                        <AlertTriangle className="w-3 h-3" /> Locked ({st.tabSwitchCount} switches)
                                      </span>
                                    ) : (
                                      <span className="text-slate-600 font-mono text-[11px]">
                                        {st.tabSwitchCount} switches (Normal)
                                      </span>
                                    )}
                                  </td>

                                  <td className="py-2.5 px-3 text-right">
                                    {st.hasSubmitted ? (
                                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                        <CheckCircle2 className="w-3.5 h-3.5" /> Submitted ({st.score} Marks)
                                      </span>
                                    ) : (
                                      <span className="text-slate-400 italic text-[11px]">In Progress</span>
                                    )}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        onClick={() => setSelectedAnalyticsSession(null)}
                        className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs cursor-pointer"
                      >
                        Close Audit
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* TAB: OVERALL ATTENDANCE INTELLIGENCE */}
        {activeTab === 'attendance' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  <CalendarCheck className="w-5 h-5 text-indigo-600" /> Overall Institutional Attendance Intelligence
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Monitor laboratory practical attendance metrics across all departments, degree semesters, and courses.
                </p>
              </div>

              <button
                onClick={() => {
                  setLoadingAttendance(true);
                  fetch('/api/attendance')
                    .then((res) => res.json())
                    .then((d) => setAttendanceData(d))
                    .finally(() => setLoadingAttendance(false));
                }}
                className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <TrendingUp className="w-3.5 h-3.5 text-indigo-600" /> Refresh Data
              </button>
            </div>

            {/* Institution Summary KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Total Practical Labs</div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  {attendanceData?.summary?.totalSessions || 0}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Conducted institution-wide</div>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Total Attendances</div>
                <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600 mt-1">
                  {attendanceData?.summary?.totalAttendances || 0}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Verified lab check-ins</div>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Active Students</div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  {attendanceData?.summary?.totalStudents || users.filter((u) => u.role === 'STUDENT').length}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Enrolled across cohorts</div>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs">
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Overall Attendance Rate</div>
                <div className={`text-2xl sm:text-3xl font-extrabold mt-1 ${
                  (attendanceData?.summary?.overallRate || 0) >= 75 ? 'text-emerald-600' : 'text-amber-600'
                }`}>
                  {attendanceData?.summary?.overallRate || 0}%
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Minimum required: 75%</div>
              </div>
            </div>

            {/* Department-Wise Attendance Matrix */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Department Performance Matrix</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {attendanceData?.departmentBreakdown?.map((dept: any) => (
                  <div key={dept.id} className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-lg text-xs font-mono font-bold">
                        {dept.code}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        dept.avgPercentage >= 75
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {dept.avgPercentage}% Avg
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{dept.name}</h4>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {dept.studentCount} Students • {dept.sessionsCount} Labs Conducted
                      </div>
                    </div>

                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-[11px] text-slate-500 font-medium">
                        <span>Check-ins: {dept.attendanceCount}</span>
                        <span>{dept.avgPercentage}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/80">
                        <div
                          className={`h-full rounded-full ${
                            dept.avgPercentage >= 75 ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                          style={{ width: `${Math.min(100, dept.avgPercentage)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Subject-Wise Attendance Breakdown Table */}
            <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
              <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-700">Filter Department:</span>
                  <select
                    value={attFilterDept}
                    onChange={(e) => setAttFilterDept(e.target.value)}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 shadow-2xs focus:outline-none focus:border-indigo-600 cursor-pointer"
                  >
                    <option value="ALL">All Departments</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.code}>
                        {d.code} - {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search course code or name..."
                    value={attSearch}
                    onChange={(e) => setAttSearch(e.target.value)}
                    className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-600 w-full sm:w-64"
                  />
                </div>
              </div>

              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-5">Course Code</th>
                    <th className="py-3 px-5">Course Title</th>
                    <th className="py-3 px-5">Dept & Academic Level</th>
                    <th className="py-3 px-5 text-center">Sessions Held</th>
                    <th className="py-3 px-5 text-center">Student Check-ins</th>
                    <th className="py-3 px-5">Attendance Rate</th>
                    <th className="py-3 px-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(!attendanceData?.subjectBreakdown || attendanceData.subjectBreakdown.length === 0) ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400 italic">
                        {loadingAttendance ? 'Loading institutional attendance records...' : 'No courses found.'}
                      </td>
                    </tr>
                  ) : (
                    attendanceData.subjectBreakdown
                      .filter((s: any) => attFilterDept === 'ALL' || s.deptCode === attFilterDept)
                      .filter((s: any) => {
                        if (!attSearch) return true;
                        const q = attSearch.toLowerCase();
                        return s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q);
                      })
                      .map((subj: any) => (
                        <tr key={subj.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-5 font-mono font-bold text-indigo-700">{subj.code}</td>
                          <td className="py-3.5 px-5 font-semibold text-slate-900">{subj.name}</td>
                          <td className="py-3.5 px-5">
                            <span className="text-slate-600 text-[11px]">
                              {subj.deptCode} {subj.yearName ? `• ${subj.yearName}` : ''} {subj.semesterName ? `• ${subj.semesterName}` : ''}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-center font-semibold text-slate-800">{subj.sessionsCount}</td>
                          <td className="py-3.5 px-5 text-center font-semibold text-indigo-700">{subj.attendancesCount}</td>
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-2 max-w-[130px]">
                              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/80">
                                <div
                                  className={`h-full rounded-full ${
                                    subj.avgRate >= 75 ? 'bg-emerald-500' : 'bg-amber-500'
                                  }`}
                                  style={{ width: `${Math.min(100, subj.avgRate)}%` }}
                                />
                              </div>
                              <span className="font-bold text-xs text-slate-900 min-w-[32px] text-right">
                                {subj.avgRate}%
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                subj.avgRate >= 75
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}
                            >
                              {subj.avgRate >= 75 ? 'Optimal' : 'Defaulter Risk'}
                            </span>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: ADMIN PROFILE & SECURITY */}
        {activeTab === 'profile' && (
          <div className="space-y-6 max-w-4xl">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <User className="w-5 h-5 text-indigo-600" /> Administrator Profile & Security
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage your institutional administrator account, system permissions, and credentials.
              </p>
            </div>

            {/* Profile Overview Card */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-2xs space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-purple-600 text-white font-bold text-2xl flex items-center justify-center shadow-md">
                    {user?.name ? user.name[0].toUpperCase() : 'A'}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{profileData?.user?.name || user?.name}</h3>
                    <div className="text-xs text-slate-500 mt-0.5">{profileData?.user?.email || user?.email}</div>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="px-2.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-full text-[10px] font-bold">
                        SYSTEM ADMINISTRATOR
                      </span>
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-600 border border-slate-200 rounded-md text-[10px]">
                        Full Platform Access
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center w-full sm:w-auto">
                  <div className="p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl min-w-[70px]">
                    <div className="text-[9px] text-slate-400 font-semibold uppercase">Students</div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">{profileData?.stats?.studentCount || 0}</div>
                  </div>
                  <div className="p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl min-w-[70px]">
                    <div className="text-[9px] text-slate-400 font-semibold uppercase">Faculty</div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">{profileData?.stats?.facultyCount || 0}</div>
                  </div>
                  <div className="p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl min-w-[70px]">
                    <div className="text-[9px] text-slate-400 font-semibold uppercase">Depts</div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">{profileData?.stats?.deptCount || 0}</div>
                  </div>
                  <div className="p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl min-w-[70px]">
                    <div className="text-[9px] text-slate-400 font-semibold uppercase">Courses</div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">{profileData?.stats?.subjectCount || 0}</div>
                  </div>
                </div>
              </div>

              {/* Password Change & Credentials Form */}
              <form onSubmit={handleUpdateAdminProfile} className="space-y-4">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-indigo-600" /> Admin Credentials & Password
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
                    <label className="block text-slate-500 mb-1 font-medium text-xs">Admin Display Name</label>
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
                      value={user?.email || 'admin@docs.edu'}
                      className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-500 cursor-not-allowed"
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
                    {profileSaving ? 'Updating...' : 'Update Admin Credentials'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* EDIT HIERARCHY MODAL */}
        {editingHierarchy && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 max-w-lg w-full space-y-4 shadow-2xl">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
                Edit {editingHierarchy.type.replace('-', ' ')}
              </h3>
              <form onSubmit={handleSaveHierarchy} className="space-y-4 text-xs">
                {editingHierarchy.type === 'academic-sessions' && (
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Session Year Range</label>
                    <input
                      type="text"
                      required
                      value={editingHierarchy.entity.yearRange || ''}
                      onChange={(e) => setEditingHierarchy({...editingHierarchy, entity: {...editingHierarchy.entity, yearRange: e.target.value}})}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                    />
                  </div>
                )}

                {editingHierarchy.type !== 'academic-sessions' && (
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Name</label>
                    <input
                      type="text"
                      required
                      value={editingHierarchy.entity.name || ''}
                      onChange={(e) => setEditingHierarchy({...editingHierarchy, entity: {...editingHierarchy.entity, name: e.target.value}})}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                    />
                  </div>
                )}

                {editingHierarchy.type === 'departments' && (
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Department Code</label>
                    <input
                      type="text"
                      required
                      value={editingHierarchy.entity.code || ''}
                      onChange={(e) => setEditingHierarchy({...editingHierarchy, entity: {...editingHierarchy.entity, code: e.target.value}})}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                    />
                  </div>
                )}

                {editingHierarchy.type === 'study-years' && (
                  <>
                    <div>
                      <label className="block text-slate-500 mb-1 font-medium">Academic Session</label>
                      <select
                        value={editingHierarchy.entity.academicSessionId}
                        onChange={(e) => setEditingHierarchy({...editingHierarchy, entity: {...editingHierarchy.entity, academicSessionId: e.target.value}})}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                      >
                        {sessions.map((s: any) => (
                          <option key={s.id} value={s.id}>{s.yearRange}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1 font-medium">Department</label>
                      <select
                        value={editingHierarchy.entity.departmentId}
                        onChange={(e) => setEditingHierarchy({...editingHierarchy, entity: {...editingHierarchy.entity, departmentId: e.target.value}})}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                      >
                        {departments.map((d: any) => (
                          <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                {editingHierarchy.type === 'semesters' && (
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Semester Number (1-8)</label>
                    <input
                      type="number"
                      min="1"
                      max="8"
                      required
                      value={editingHierarchy.entity.number || 1}
                      onChange={(e) => setEditingHierarchy({...editingHierarchy, entity: {...editingHierarchy.entity, number: parseInt(e.target.value, 10)}})}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                    />
                  </div>
                )}

                {editingHierarchy.type === 'divisions' && (
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Assigned Semester</label>
                    <select
                      value={editingHierarchy.entity.semesterId || ''}
                      onChange={(e) => setEditingHierarchy({...editingHierarchy, entity: {...editingHierarchy.entity, semesterId: e.target.value}})}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                    >
                      <option value="">No specific semester</option>
                      {allSemesters.map((sem: any) => (
                        <option key={sem.id} value={sem.id}>
                          {sem.name} ({sem.studyYear?.name || 'Class'})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {editingHierarchy.type === 'batches' && (
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Assigned Division</label>
                    <select
                      value={editingHierarchy.entity.divisionId}
                      onChange={(e) => setEditingHierarchy({...editingHierarchy, entity: {...editingHierarchy.entity, divisionId: e.target.value}})}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                    >
                      {allDivisions.map((div: any) => (
                        <option key={div.id} value={div.id}>
                          {div.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
                  <button type="button" onClick={() => setEditingHierarchy(null)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs cursor-pointer shadow-xs">Save Changes</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* CONFIGURE ACADEMIC HIERARCHY MODAL */}
        {showConfigModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 max-w-lg w-full space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Settings2 className="w-4 h-4 text-indigo-600" /> Configure Academic Hierarchy
                </h3>
                <button onClick={() => setShowConfigModal(false)} className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer">✕</button>
              </div>

              {/* Sub-tabs inside modal */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 border-b border-slate-100">
                {[
                  { id: 'session', label: '1. Session' },
                  { id: 'department', label: '2. Department' },
                  { id: 'class', label: '3. Class' },
                  { id: 'semester', label: '4. Semester' },
                  { id: 'division', label: '5. Division' },
                  { id: 'batch', label: '6. Batch' },
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setConfigSubTab(st.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                      configSubTab === st.id ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-50 text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {/* Sub-form 1: Session */}
              {configSubTab === 'session' && (
                <form onSubmit={handleCreateSession} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Academic Session Year Range</label>
                    <select
                      required
                      value={newSessionRange}
                      onChange={(e) => setNewSessionRange(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                    >
                      <option value="" disabled>Select Year Range</option>
                      <option value="2021-2022">2021-2022</option>
                      <option value="2022-2023">2022-2023</option>
                      <option value="2023-2024">2023-2024</option>
                      <option value="2024-2025">2024-2025</option>
                      <option value="2025-2026">2025-2026</option>
                      <option value="2026-2027">2026-2027</option>
                      <option value="2027-2028">2027-2028</option>
                      <option value="2028-2029">2028-2029</option>
                      <option value="2029-2030">2029-2030</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="isCurrentSessionCheck"
                      checked={newSessionIsCurrent}
                      onChange={(e) => setNewSessionIsCurrent(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                    <label htmlFor="isCurrentSessionCheck" className="text-slate-700 font-medium cursor-pointer">
                      Set as current active academic session
                    </label>
                  </div>

                  <button type="submit" className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl shadow-xs cursor-pointer">
                    Save Academic Session
                  </button>
                </form>
              )}

              {/* Sub-form 2: Department */}
              {configSubTab === 'department' && (
                <form onSubmit={handleCreateDept} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Department Code</label>
                    <input
                      type="text"
                      required
                      value={newDeptCode}
                      onChange={(e) => setNewDeptCode(e.target.value)}
                      placeholder="e.g. CSE-DS"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Department Name</label>
                    <input
                      type="text"
                      required
                      value={newDeptName}
                      onChange={(e) => setNewDeptName(e.target.value)}
                      placeholder="e.g. Computer Science & Engineering (Data Science)"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                    />
                  </div>
                  <button type="submit" className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl shadow-xs cursor-pointer">
                    Save Department
                  </button>
                </form>
              )}

              {/* Sub-form 3: Class */}
              {configSubTab === 'class' && (
                <form onSubmit={handleCreateStudyYear} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Target Academic Session</label>
                    <select
                      value={sySessionId || selectedSessionId || sessions[0]?.id || ''}
                      onChange={(e) => setSySessionId(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                    >
                      {sessions.map((s) => (
                        <option key={s.id} value={s.id}>{s.yearRange} {s.isCurrent ? '(Active)' : ''}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Department</label>
                    <select
                      value={syDeptId || departments[0]?.id || ''}
                      onChange={(e) => setSyDeptId(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Class / Study Year</label>
                    <select
                      value={syName}
                      onChange={(e) => setSyName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                    >
                      <option value="FY">FY (First Year - Sem 1 & 2)</option>
                      <option value="SY">SY (Second Year - Sem 3 & 4)</option>
                      <option value="TY">TY (Third Year - Sem 5 & 6)</option>
                      <option value="Final Year">Final Year (Sem 7 & 8)</option>
                    </select>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Standard semesters will automatically be provisioned for this class.
                    </p>
                  </div>

                  <button type="submit" className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl shadow-xs cursor-pointer">
                    Save Class
                  </button>
                </form>
              )}

              {/* Sub-form 4: Semester */}
              {configSubTab === 'semester' && (
                <form onSubmit={handleCreateSemester} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Department</label>
                    <select
                      value={semDeptId || departments[0]?.id || ''}
                      onChange={(e) => {
                        setSemDeptId(e.target.value);
                        const selDept = departments.find((d) => d.id === e.target.value);
                        if (selDept?.studyYears?.length > 0) setSemStudyYearId(selDept.studyYears[0].id);
                      }}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Class / Study Year</label>
                    <select
                      value={semStudyYearId}
                      onChange={(e) => setSemStudyYearId(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                    >
                      {(() => {
                        const curDept = departments.find((d) => d.id === (semDeptId || departments[0]?.id));
                        const syList = curDept?.studyYears || [];
                        if (syList.length === 0) return <option value="">No classes in this department</option>;
                        return syList.map((sy: any) => (
                          <option key={sy.id} value={sy.id}>{sy.name}</option>
                        ));
                      })()}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 mb-1 font-medium">Semester Number</label>
                      <select
                        value={semNumber}
                        onChange={(e) => {
                          setSemNumber(e.target.value);
                          setSemName(`Semester ${e.target.value}`);
                        }}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                          <option key={n} value={n}>Semester {n}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-500 mb-1 font-medium">Semester Label</label>
                      <input
                        type="text"
                        required
                        value={semName}
                        onChange={(e) => setSemName(e.target.value)}
                        placeholder="e.g. Semester 3"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                      />
                    </div>
                  </div>

                  <button type="submit" className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl shadow-xs cursor-pointer">
                    Save Semester
                  </button>
                </form>
              )}

              {/* Sub-form 5: Division */}
              {configSubTab === 'division' && (
                <form onSubmit={handleCreateDivision} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Department</label>
                    <select
                      value={divDeptId || departments[0]?.id || ''}
                      onChange={(e) => {
                        setDivDeptId(e.target.value);
                        const selDept = departments.find((d) => d.id === e.target.value);
                        if (selDept?.studyYears?.length > 0) {
                          setDivSyId(selDept.studyYears[0].id);
                          if (selDept.studyYears[0].semesters?.length > 0) {
                            setDivSemId(selDept.studyYears[0].semesters[0].id);
                          }
                        }
                      }}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Class / Study Year</label>
                    <select
                      value={divSyId}
                      onChange={(e) => {
                        setDivSyId(e.target.value);
                        const curDept = departments.find((d) => d.id === (divDeptId || departments[0]?.id));
                        const selSy = curDept?.studyYears?.find((s: any) => s.id === e.target.value);
                        if (selSy?.semesters?.length > 0) setDivSemId(selSy.semesters[0].id);
                      }}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                    >
                      {(() => {
                        const curDept = departments.find((d) => d.id === (divDeptId || departments[0]?.id));
                        const syList = curDept?.studyYears || [];
                        if (syList.length === 0) return <option value="">No classes configured</option>;
                        return syList.map((sy: any) => (
                          <option key={sy.id} value={sy.id}>{sy.name}</option>
                        ));
                      })()}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Semester</label>
                    <select
                      value={divSemId}
                      onChange={(e) => setDivSemId(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                    >
                      {(() => {
                        const curDept = departments.find((d) => d.id === (divDeptId || departments[0]?.id));
                        const curSy = curDept?.studyYears?.find((s: any) => s.id === divSyId) || curDept?.studyYears?.[0];
                        const semList = curSy?.semesters || [];
                        if (semList.length === 0) return <option value="">No semesters in this class</option>;
                        return semList.map((s: any) => (
                          <option key={s.id} value={s.id}>{s.name || `Semester ${s.number}`}</option>
                        ));
                      })()}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Division Name</label>
                    <input
                      type="text"
                      required
                      value={divName}
                      onChange={(e) => setDivName(e.target.value)}
                      placeholder="e.g. Division A or Division D"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                    />
                  </div>

                  <button type="submit" className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl shadow-xs cursor-pointer">
                    Save Division
                  </button>
                </form>
              )}

              {/* Sub-form 6: Batch */}
              {configSubTab === 'batch' && (
                <form onSubmit={handleCreateBatch} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Department</label>
                    <select
                      value={batchDeptId || departments[0]?.id || ''}
                      onChange={(e) => {
                        setBatchDeptId(e.target.value);
                        const selDept = departments.find((d) => d.id === e.target.value);
                        if (selDept?.studyYears?.length > 0) {
                          setBatchSyId(selDept.studyYears[0].id);
                          if (selDept.studyYears[0].semesters?.length > 0) {
                            setBatchSemId(selDept.studyYears[0].semesters[0].id);
                            if (selDept.studyYears[0].semesters[0].divisions?.length > 0) {
                              setBatchDivId(selDept.studyYears[0].semesters[0].divisions[0].id);
                            }
                          }
                        }
                      }}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Class / Study Year</label>
                    <select
                      value={batchSyId}
                      onChange={(e) => {
                        setBatchSyId(e.target.value);
                        const curDept = departments.find((d) => d.id === (batchDeptId || departments[0]?.id));
                        const selSy = curDept?.studyYears?.find((s: any) => s.id === e.target.value);
                        if (selSy?.semesters?.length > 0) {
                          setBatchSemId(selSy.semesters[0].id);
                          if (selSy.semesters[0].divisions?.length > 0) {
                            setBatchDivId(selSy.semesters[0].divisions[0].id);
                          }
                        }
                      }}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                    >
                      {(() => {
                        const curDept = departments.find((d) => d.id === (batchDeptId || departments[0]?.id));
                        const syList = curDept?.studyYears || [];
                        if (syList.length === 0) return <option value="">No classes configured</option>;
                        return syList.map((sy: any) => (
                          <option key={sy.id} value={sy.id}>{sy.name}</option>
                        ));
                      })()}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Semester</label>
                    <select
                      value={batchSemId}
                      onChange={(e) => {
                        setBatchSemId(e.target.value);
                        const curDept = departments.find((d) => d.id === (batchDeptId || departments[0]?.id));
                        const curSy = curDept?.studyYears?.find((s: any) => s.id === batchSyId) || curDept?.studyYears?.[0];
                        const selSem = curSy?.semesters?.find((s: any) => s.id === e.target.value);
                        if (selSem?.divisions?.length > 0) setBatchDivId(selSem.divisions[0].id);
                      }}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                    >
                      {(() => {
                        const curDept = departments.find((d) => d.id === (batchDeptId || departments[0]?.id));
                        const curSy = curDept?.studyYears?.find((s: any) => s.id === batchSyId) || curDept?.studyYears?.[0];
                        const semList = curSy?.semesters || [];
                        if (semList.length === 0) return <option value="">No semesters in this class</option>;
                        return semList.map((s: any) => (
                          <option key={s.id} value={s.id}>{s.name || `Semester ${s.number}`}</option>
                        ));
                      })()}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Target Division</label>
                    <select
                      value={batchDivId}
                      onChange={(e) => setBatchDivId(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white cursor-pointer"
                    >
                      {(() => {
                        const curDept = departments.find((d) => d.id === (batchDeptId || departments[0]?.id));
                        const curSy = curDept?.studyYears?.find((s: any) => s.id === batchSyId) || curDept?.studyYears?.[0];
                        const curSem = curSy?.semesters?.find((s: any) => s.id === batchSemId) || curSy?.semesters?.[0];
                        const divList = curSem?.divisions || curSy?.divisions || [];
                        if (divList.length === 0) return <option value="">No divisions found</option>;
                        return divList.map((div: any) => (
                          <option key={div.id} value={div.id}>{div.name}</option>
                        ));
                      })()}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Batch Name</label>
                    <input
                      type="text"
                      required
                      value={batchName}
                      onChange={(e) => setBatchName(e.target.value)}
                      placeholder="e.g. Batch 1 or D1"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                    />
                  </div>

                  <button type="submit" className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl shadow-xs cursor-pointer">
                    Save Batch
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* CREATE / EDIT RUBRIC MODAL */}
        {showRubricModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900">
                  {editingRubricId ? 'Edit Evaluation Rubric' : 'Create Evaluation Rubric'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setShowRubricModal(false);
                    setEditingRubricId(null);
                    setRubricError('');
                  }}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleSaveRubric} className="space-y-4 text-xs">
                {rubricError && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
                    {rubricError}
                  </div>
                )}

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Rubric Title</label>
                  <input
                    type="text"
                    required
                    value={rubricTitle}
                    onChange={(e) => setRubricTitle(e.target.value)}
                    placeholder="e.g. Standard Practical Evaluation Rubric"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-slate-500 font-medium">Maximum Marks</label>
                    {(() => {
                      const criteriaSum = rubricCriteria.reduce(
                        (sum, item) => sum + (parseFloat(String(item.marks)) || 0),
                        0
                      );
                      const maxNum = parseFloat(rubricMaxMarks) || 0;
                      const differs = Math.abs(criteriaSum - maxNum) > 0.001;
                      return (
                        <div className="flex items-center gap-2">
                          <span className={`text-[11px] font-medium ${differs ? 'text-amber-600' : 'text-emerald-600'}`}>
                            Criteria Sum: {criteriaSum} Marks
                          </span>
                          {differs && criteriaSum > 0 && (
                            <button
                              type="button"
                              onClick={() => setRubricMaxMarks(String(criteriaSum))}
                              className="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                            >
                              Match Max
                            </button>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    required
                    value={rubricMaxMarks}
                    onChange={(e) => setRubricMaxMarks(e.target.value)}
                    placeholder="10"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  />
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-slate-500 font-medium">Criteria Breakdown</label>
                    <button
                      type="button"
                      onClick={() =>
                        setRubricCriteria((prev) => [...prev, { category: '', marks: 0 }])
                      }
                      className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Add Criterion
                    </button>
                  </div>

                  <div className="space-y-2">
                    {rubricCriteria.map((criterion, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          required
                          value={criterion.category}
                          onChange={(e) => {
                            const val = e.target.value;
                            setRubricCriteria((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, category: val } : item))
                            );
                          }}
                          placeholder="Criterion name (e.g. Program Logic)"
                          className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                        />
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          required
                          value={criterion.marks}
                          onChange={(e) => {
                            const val = e.target.value;
                            setRubricCriteria((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, marks: val } : item))
                            );
                          }}
                          placeholder="Marks"
                          className="w-24 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono focus:bg-white"
                        />
                        <button
                          type="button"
                          disabled={rubricCriteria.length <= 1}
                          onClick={() =>
                            setRubricCriteria((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="p-2 text-slate-400 hover:text-rose-600 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg cursor-pointer"
                          title="Remove Criterion"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setShowRubricModal(false);
                      setEditingRubricId(null);
                      setRubricError('');
                    }}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs"
                  >
                    {editingRubricId ? 'Update Rubric' : 'Save Rubric'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ADD TIMETABLE SLOT MODAL */}
        {showTimetableModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 max-w-md w-full space-y-4 shadow-2xl">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">Add Timetable Slot</h3>
              <form onSubmit={handleCreateTimetableSlot} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Subject</label>
                  <select
                    value={ttSubjectId}
                    onChange={(e) => setTtSubjectId(e.target.value)}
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
                    value={ttBatchId}
                    onChange={(e) => setTtBatchId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  >
                    {allBatches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}{b.division?.name ? ` (${b.division.name})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Faculty</label>
                  <select
                    value={ttFacultyId}
                    onChange={(e) => setTtFacultyId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  >
                    {facultyUsers.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} ({f.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-slate-500 text-[11px] font-medium">Quick 2-Hour Practical Presets</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => { setTtStart('09:00'); setTtEnd('11:00'); }}
                      className="px-2.5 py-1.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 text-slate-700 rounded-lg text-[11px] font-medium border border-slate-200 transition-colors cursor-pointer text-left"
                    >
                      Slot 1: 09:00 – 11:00 AM
                    </button>
                    <button
                      type="button"
                      onClick={() => { setTtStart('11:15'); setTtEnd('13:15'); }}
                      className="px-2.5 py-1.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 text-slate-700 rounded-lg text-[11px] font-medium border border-slate-200 transition-colors cursor-pointer text-left"
                    >
                      Slot 2: 11:15 – 01:15 PM
                    </button>
                    <button
                      type="button"
                      onClick={() => { setTtStart('14:00'); setTtEnd('16:00'); }}
                      className="px-2.5 py-1.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 text-slate-700 rounded-lg text-[11px] font-medium border border-slate-200 transition-colors cursor-pointer text-left"
                    >
                      Slot 3: 02:00 – 04:00 PM
                    </button>
                    <button
                      type="button"
                      onClick={() => { setTtStart('16:15'); setTtEnd('18:15'); }}
                      className="px-2.5 py-1.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 text-slate-700 rounded-lg text-[11px] font-medium border border-slate-200 transition-colors cursor-pointer text-left"
                    >
                      Slot 4: 04:15 – 06:15 PM
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Day</label>
                    <select
                      value={ttDay}
                      onChange={(e) => setTtDay(e.target.value)}
                      className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                    >
                      <option value="MONDAY">MONDAY</option>
                      <option value="TUESDAY">TUESDAY</option>
                      <option value="WEDNESDAY">WEDNESDAY</option>
                      <option value="THURSDAY">THURSDAY</option>
                      <option value="FRIDAY">FRIDAY</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Start</label>
                    <input type="text" value={ttStart} onChange={(e) => setTtStart(e.target.value)} placeholder="09:00" className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white" />
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">End</label>
                    <input type="text" value={ttEnd} onChange={(e) => setTtEnd(e.target.value)} placeholder="11:00" className="w-full px-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white" />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Room No</label>
                  <input type="text" value={ttRoom} onChange={(e) => setTtRoom(e.target.value)} placeholder="Lab 302" className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white" />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowTimetableModal(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs"
                  >
                    Save Slot
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* EDIT USER MODAL */}
        {showUserModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 max-w-lg w-full space-y-4 shadow-2xl">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
                {editingUser ? 'Edit User Details' : 'Add New User'}
              </h3>
              <form onSubmit={handleSaveUser} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Full Name</label>
                  <input
                    type="text"
                    required
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="e.g. Prof. Ananya Sharma"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Email Address</label>
                  <input
                    type="email"
                    required
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="e.g. faculty@docs.edu"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Password {editingUser && '(Leave blank to keep unchanged)'}</label>
                  <input
                    type="password"
                    value={userPassword}
                    onChange={(e) => setUserPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-500 mb-1 font-medium">Role</label>
                    <select
                      value={userRole}
                      onChange={(e) => setUserRole(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                    >
                      <option value="STUDENT">STUDENT</option>
                      <option value="FACULTY">FACULTY</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </div>

                  {userRole === 'STUDENT' ? (
                    <div>
                      <label className="block text-slate-500 mb-1 font-medium">Roll Number</label>
                      <input
                        type="text"
                        value={userRollNo}
                        onChange={(e) => setUserRollNo(e.target.value)}
                        placeholder="e.g. 21DS05"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-slate-500 mb-1 font-medium">Employee ID</label>
                      <input
                        type="text"
                        value={userEmployeeId}
                        onChange={(e) => setUserEmployeeId(e.target.value)}
                        placeholder="e.g. FAC-101"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Department</label>
                  <select
                    value={userDeptId}
                    onChange={(e) => {
                      setUserDeptId(e.target.value);
                      setUserStudyYearId('');
                      setUserBatchId('');
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  >
                    <option value="">Select Department</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.code})
                      </option>
                    ))}
                  </select>
                </div>

                {userRole === 'STUDENT' && (() => {
                  const selectedDept = departments.find((d) => d.id === userDeptId);
                  const availableStudyYears = selectedDept?.studyYears || [];
                  const filteredBatches = allBatchesWithLineage.filter((b) => {
                    if (userDeptId && b.departmentId !== userDeptId) return false;
                    if (userStudyYearId && b.studyYearId !== userStudyYearId) return false;
                    return true;
                  });

                  return (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-slate-500 mb-1 font-medium">Academic Year (Filter Batches)</label>
                        <select
                          value={userStudyYearId}
                          onChange={(e) => {
                            setUserStudyYearId(e.target.value);
                            setUserBatchId('');
                          }}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                        >
                          <option value="">
                            {selectedDept ? `All Academic Years (${selectedDept.code})` : 'All Academic Years'}
                          </option>
                          {availableStudyYears.map((sy: any) => (
                            <option key={sy.id} value={sy.id}>
                              {sy.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-500 mb-1 font-medium">
                          Allocated Batch ({filteredBatches.length} available)
                        </label>
                        <select
                          value={userBatchId}
                          onChange={(e) => setUserBatchId(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                        >
                          <option value="">Select Batch</option>
                          {filteredBatches.length === 0 ? (
                            <option value="" disabled>No batches found for selected Department/Year</option>
                          ) : (
                            filteredBatches.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name} — {b.divisionName} ({b.studyYearName})
                              </option>
                            ))
                          )}
                        </select>
                      </div>
                    </div>
                  );
                })()}

                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowUserModal(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs"
                  >
                    Save User
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ALLOCATION MODAL */}
        {showAllocationModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 max-w-md w-full space-y-4 shadow-2xl">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
                Allocate Faculty to Course Batch
              </h3>
              <form onSubmit={handleCreateAllocation} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Course</label>
                  <select
                    value={allocSubjId}
                    onChange={(e) => setAllocSubjId(e.target.value)}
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
                    value={allocBatchId}
                    onChange={(e) => setAllocBatchId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  >
                    {allBatches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}{b.division?.name ? ` (${b.division.name})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-medium">Faculty in Charge</label>
                  <select
                    value={allocFacultyId}
                    onChange={(e) => setAllocFacultyId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white"
                  >
                    {facultyUsers.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} ({f.employeeId || f.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowAllocationModal(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs"
                  >
                    Allocate Faculty
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* CREATE SUBJECT MODAL */}
        {showSubjectModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 max-w-md w-full space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900">Create New Course</h3>
                <button
                  onClick={() => { setShowSubjectModal(false); setSubjError(''); }}
                  className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleCreateSubject} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Course Code</label>
                  <input
                    type="text"
                    required
                    value={subjCode}
                    onChange={(e) => setSubjCode(e.target.value)}
                    placeholder="e.g. ML201 or CS301"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Course Name</label>
                  <input
                    type="text"
                    required
                    value={subjName}
                    onChange={(e) => setSubjName(e.target.value)}
                    placeholder="e.g. Machine Learning & Pattern Recognition"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Department</label>
                  <select
                    value={subjDeptId || departments[0]?.id || ''}
                    onChange={(e) => {
                      const deptId = e.target.value;
                      setSubjDeptId(deptId);
                      const selDept = departments.find((d) => d.id === deptId);
                      if (selDept && selDept.studyYears?.length > 0) {
                        setSubjStudyYearId(selDept.studyYears[0].id);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium cursor-pointer focus:bg-white"
                  >
                    {departments.length === 0 ? (
                      <option value="">Default Department (CSE-DS)</option>
                    ) : (
                      departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.code} — {d.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Class / Study Year</label>
                  <select
                    value={subjStudyYearId}
                    onChange={(e) => {
                      setSubjStudyYearId(e.target.value);
                      const currentDept = departments.find((d) => d.id === (subjDeptId || departments[0]?.id));
                      const selSy = currentDept?.studyYears?.find((s: any) => s.id === e.target.value);
                      if (selSy?.semesters?.length > 0) {
                        setSubjSemesterId(selSy.semesters[0].id);
                      } else {
                        setSubjSemesterId('');
                      }
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium cursor-pointer focus:bg-white"
                  >
                    {(() => {
                      const currentDept = departments.find((d) => d.id === (subjDeptId || departments[0]?.id));
                      const syList = currentDept?.studyYears || [];
                      if (syList.length === 0) {
                        return <option value="">Default Study Year (SY)</option>;
                      }
                      return syList.map((sy: any) => (
                        <option key={sy.id} value={sy.id}>
                          {sy.name} ({sy.semesters?.length || 0} Semesters)
                        </option>
                      ));
                    })()}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Semester (Optional)</label>
                  <select
                    value={subjSemesterId}
                    onChange={(e) => setSubjSemesterId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium cursor-pointer focus:bg-white"
                  >
                    <option value="">Select Semester</option>
                    {(() => {
                      const currentDept = departments.find((d) => d.id === (subjDeptId || departments[0]?.id));
                      const currentSy = currentDept?.studyYears?.find((sy: any) => sy.id === subjStudyYearId) || currentDept?.studyYears?.[0];
                      const semList = currentSy?.semesters || [];
                      return semList.map((sem: any) => (
                        <option key={sem.id} value={sem.id}>
                          {sem.name || `Semester ${sem.number}`}
                        </option>
                      ));
                    })()}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Evaluation Rubric (Optional)</label>
                  <select
                    value={subjRubricId}
                    onChange={(e) => setSubjRubricId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium cursor-pointer focus:bg-white"
                  >
                    <option value="">Default Practical Rubric (10 Marks)</option>
                    {rubrics.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title} ({r.maxMarks} Marks)
                      </option>
                    ))}
                  </select>
                </div>

                {subjError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold">
                    {subjError}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => { setShowSubjectModal(false); setSubjError(''); }}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs"
                  >
                    Create Course
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* BULK DATA IMPORT MODAL (.XLSX / .CSV) */}
        {showImportModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 max-w-lg w-full space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-900">Bulk Data Import (.xlsx / .csv)</h3>
                </div>
                <button
                  onClick={() => { setShowImportModal(false); setImportFeedback(null); }}
                  className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleBulkImport} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Import Category</label>
                  <select
                    value={importType}
                    onChange={(e) => {
                      setImportType(e.target.value as any);
                      setImportFeedback(null);
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-medium focus:bg-white"
                  >
                    <option value="students">Student Accounts (with Dept & Batch Allocation)</option>
                    <option value="faculty">Faculty Profiles (with Employee ID & Dept)</option>
                    <option value="allocations">Staff-to-Subject & Batch Mapping</option>
                  </select>
                </div>

                <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-indigo-900">Need formatted template?</div>
                    <div className="text-[11px] text-indigo-700">Download the standard CSV template for {importType}.</div>
                  </div>
                  <a
                    href={`/api/admin/import?type=${importType}`}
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
                    onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
                  />
                </div>

                {importFeedback && (
                  <div
                    className={`p-3 rounded-xl border text-xs ${
                      importFeedback.success
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border-rose-200 text-rose-800'
                    }`}
                  >
                    <div className="font-semibold">{importFeedback.message}</div>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => { setShowImportModal(false); setImportFeedback(null); }}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={importing || !importFile}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl font-semibold flex items-center gap-2 cursor-pointer shadow-xs"
                  >
                    {importing ? 'Importing...' : 'Upload & Import'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </SidebarLayout>
  );
}
