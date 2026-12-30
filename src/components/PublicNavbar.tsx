'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Home, BookOpen, LogIn, Menu, X } from 'lucide-react';

interface PublicNavbarProps {
  active?: 'home' | 'manual' | 'login';
  onSelectHome?: () => void;
  onSelectManual?: () => void;
}

export default function PublicNavbar({
  active = 'home',
  onSelectHome,
  onSelectManual,
}: PublicNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleHomeClick = (e: React.MouseEvent) => {
    if (onSelectHome) {
      e.preventDefault();
      onSelectHome();
    }
    setMobileOpen(false);
  };

  const handleManualClick = (e: React.MouseEvent) => {
    if (onSelectManual) {
      e.preventDefault();
      onSelectManual();
    }
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/90">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-slate-900 p-0.5 shadow-xs flex items-center justify-center shrink-0">
            <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center overflow-hidden p-1">
              <img
                src="/logo.jpg"
                alt="Docs Logo"
                className="w-full h-full object-contain mix-blend-multiply"
              />
            </div>
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 tracking-tight leading-none">
              DOCS V1
            </div>
            <div className="text-[10px] font-medium text-slate-400 mt-0.5 leading-none">
              Digital Online Coding System
            </div>
          </div>
        </Link>

        {/* Desktop 3-item Taskbar */}
        <nav className="hidden sm:flex items-center gap-2" aria-label="Main Navigation">
          <Link
            href="/#home"
            onClick={handleHomeClick}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              active === 'home'
                ? 'bg-slate-100 text-slate-900'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>

          <Link
            href="/#user-manual"
            onClick={handleManualClick}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              active === 'manual'
                ? 'bg-slate-100 text-slate-900'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>User Manual</span>
          </Link>

          <Link
            href="/login"
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-xs ${
              active === 'login'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-900 hover:bg-slate-800 text-white'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Login</span>
          </Link>
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="sm:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown (3 items) */}
      {mobileOpen && (
        <div className="sm:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1.5">
          <Link
            href="/#home"
            onClick={handleHomeClick}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Home className="w-4 h-4 text-slate-500" />
            <span>Home</span>
          </Link>
          <Link
            href="/#user-manual"
            onClick={handleManualClick}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <BookOpen className="w-4 h-4 text-slate-500" />
            <span>User Manual</span>
          </Link>
          <Link
            href="/login"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-slate-900 text-white"
          >
            <LogIn className="w-4 h-4" />
            <span>Login</span>
          </Link>
        </div>
      )}
    </header>
  );
}
