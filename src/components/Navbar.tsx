'use client';

import { useRouter } from 'next/navigation';
import { LogOut, Code2, Bell, Shield, UserCheck, GraduationCap } from 'lucide-react';

interface NavbarProps {
  user: {
    name: string;
    email: string;
    role: 'ADMIN' | 'FACULTY' | 'STUDENT';
  };
  activeSession?: string;
}

export default function Navbar({ user, activeSession = '2026-2027' }: NavbarProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const getRoleBadge = () => {
    switch (user.role) {
      case 'ADMIN':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            <Shield className="w-3 h-3" /> Admin
          </span>
        );
      case 'FACULTY':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <UserCheck className="w-3 h-3" /> Faculty
          </span>
        );
      case 'STUDENT':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <GraduationCap className="w-3 h-3" /> Student
          </span>
        );
    }
  };

  return (
    <header className="bg-white/85 backdrop-blur-md border-b border-slate-200/90 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center shadow-xs">
            <Code2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-base text-slate-900 tracking-tight">DOCS V1</span>
            <span className="ml-2 text-xs font-medium text-slate-500 px-2 py-0.5 bg-slate-100 rounded-md border border-slate-200">
              Session: {activeSession}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {getRoleBadge()}

          <div className="hidden sm:flex flex-col items-end">
            <span className="text-xs font-semibold text-slate-900">{user.name}</span>
            <span className="text-[11px] text-slate-400 font-mono">{user.email}</span>
          </div>

          <button
            onClick={handleLogout}
            title="Logout"
            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
