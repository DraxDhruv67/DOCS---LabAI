'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LogOut,
  Menu,
  X,
  GraduationCap,
  Shield,
  UserCheck,
  ChevronRight,
  Bell,
  Sparkles,
} from 'lucide-react';

interface Tab {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface SidebarLayoutProps {
  user: any;
  tabs: Tab[];
  activeTab: string;
  onTabChange: (id: string) => void;
  activeSession?: string;
  children: React.ReactNode;
}

export default function SidebarLayout({
  user,
  tabs,
  activeTab,
  onTabChange,
  activeSession,
  children,
}: SidebarLayoutProps) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const RoleIcon =
    user?.role === 'ADMIN'
      ? Shield
      : user?.role === 'FACULTY'
      ? UserCheck
      : GraduationCap;

  const roleBadgeStyle =
    user?.role === 'ADMIN'
      ? 'bg-purple-50 text-purple-700 border-purple-200/80'
      : user?.role === 'FACULTY'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
      : 'bg-indigo-50 text-indigo-700 border-indigo-200/80';

  return (
    <div className="min-h-screen bg-[#f8fafc] flex font-sans text-slate-900">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-slate-200/80 z-40 flex flex-col shadow-[1px_0_10px_rgba(0,0,0,0.02)] transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 lg:static lg:flex`}
      >
        {/* Logo / Branding */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 p-0.5 shadow-sm flex items-center justify-center shrink-0">
              <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center overflow-hidden p-1">
                <img src="/logo.jpg" alt="Docs Logo" className="w-full h-full object-contain mix-blend-multiply" />
              </div>
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 tracking-tight leading-none">DOCS V1</div>
              <div className="text-[10px] font-medium text-slate-400 mt-1 leading-none">Lab Intelligence</div>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* User Identity Card */}
        <div className="px-4 py-3.5 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-slate-700 shrink-0">
              <RoleIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-slate-900 truncate">{user?.name}</div>
              <div className="text-[10px] text-slate-400 font-mono truncate">{user?.email}</div>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-semibold uppercase tracking-wider ${roleBadgeStyle}`}>
              <RoleIcon className="w-3 h-3" /> {user?.role}
            </span>
            {user?.rollNo && (
              <span className="text-[10px] font-mono text-slate-500 font-medium">
                #{user.rollNo}
              </span>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  onTabChange(tab.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer text-left ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm font-semibold'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span className="truncate">{tab.label}</span>
                {isActive && <ChevronRight className="w-3.5 h-3.5 ml-auto flex-shrink-0 opacity-80" />}
              </button>
            );
          })}
        </nav>

        {/* Academic Session Badge */}
        {activeSession && (
          <div className="px-3.5 py-3 border-t border-slate-100">
            <div className="px-3 py-2 bg-emerald-50/70 border border-emerald-200/80 rounded-xl text-[11px] text-emerald-800 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <div className="truncate">
                <span className="font-semibold">Active:</span> {activeSession}
              </div>
            </div>
          </div>
        )}

        {/* Logout */}
        <div className="p-3 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        {/* Top bar (mobile hamburger + breadcrumb + actions) */}
        <header className="bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-20 shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="text-slate-500 hidden sm:inline">Workspace</span>
              <span className="hidden sm:inline">/</span>
              <span className="font-semibold text-slate-800">
                {tabs.find((t) => t.id === activeTab)?.label || 'Dashboard'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer" title="Notifications">
              <Bell className="w-4 h-4" />
            </button>
            <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-700">
              <RoleIcon className="w-4 h-4" />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 sm:px-8 lg:px-10 py-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
