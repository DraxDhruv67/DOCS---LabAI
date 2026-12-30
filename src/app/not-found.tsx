import Link from 'next/link';
import { Code2, Home, LogIn, AlertTriangle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 bg-slate-50 text-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-80" />

      <div className="w-full max-w-md bg-white border border-slate-200/90 p-8 sm:p-10 rounded-3xl shadow-[0_12px_45px_-10px_rgba(0,0,0,0.08)] relative z-10 text-center">
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-indigo-50 border border-indigo-200/70 flex items-center justify-center text-indigo-600">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-600 mb-1">
          Error 404
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Page Not Found
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
          The laboratory workspace, practical session, or route you requested does not exist or has been moved.
        </p>

        <div className="mt-7 flex flex-col sm:flex-row gap-2.5">
          <Link
            href="/"
            className="flex-1 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-xs"
          >
            <Home className="w-4 h-4" />
            <span>Go to Workspace</span>
          </Link>
          <Link
            href="/login"
            className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-semibold rounded-xl text-xs sm:text-sm transition-all flex items-center justify-center gap-2 border border-slate-200"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In</span>
          </Link>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-center gap-2 text-[11px] text-slate-400">
          <Code2 className="w-3.5 h-3.5 text-slate-400" />
          <span>DOCS V1 — Academic Laboratory Platform</span>
        </div>
      </div>
    </div>
  );
}
