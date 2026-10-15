'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, GraduationCap, UserCheck, ArrowRight, KeyRound, Sparkles, Lock } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      const role = data.user.role;
      if (role === 'ADMIN') router.push('/admin/dashboard');
      else if (role === 'FACULTY') router.push('/faculty/dashboard');
      else if (role === 'STUDENT') router.push('/student/dashboard');
      else router.push('/login');
    } catch (err: any) {
      setError(err.message || 'Failed to authenticate');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 bg-slate-50 text-slate-900 relative overflow-hidden">
      {/* Subtle Stripe-style micro-dot grid background */}
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-80" />

      {/* Top subtle indigo glow accent */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-200/40 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-white border border-slate-200/90 p-8 sm:p-10 rounded-3xl shadow-[0_12px_45px_-10px_rgba(0,0,0,0.08)] relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-800 p-0.5 shadow-md flex items-center justify-center mb-3">
            <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center overflow-hidden p-1.5">
              <img src="/logo.jpg" alt="Docs Logo" className="w-full h-full object-contain mix-blend-multiply" />
            </div>
          </div>
          
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200/60 text-indigo-700 text-[11px] font-semibold mb-1">
            <Lock className="w-3 h-3" /> Secure Institutional Portal
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">DOCS V1 Platform</h1>
          <p className="text-xs text-slate-500 text-center mt-1">Digital Academic Laboratory & Coding Workspace</p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Academic Email ID
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. student@docs.edu"
              className="w-full px-4 py-2.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 text-xs sm:text-sm transition-all"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Password
              </label>
              <span className="text-[11px] text-slate-400">Default: role123</span>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 text-xs sm:text-sm transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white font-semibold rounded-xl text-xs sm:text-sm transition-all shadow-sm flex items-center justify-center gap-2 group disabled:opacity-50 cursor-pointer mt-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>Sign In to Workspace</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100">
          <p className="text-[11px] font-medium text-slate-500 text-center mb-3 flex items-center justify-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-indigo-600" /> Instant Demo Role Fill
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('admin@docs.edu', 'admin123')}
              className="flex flex-col items-center justify-center p-2.5 bg-slate-50/80 hover:bg-indigo-50/50 hover:border-indigo-200 border border-slate-200/90 rounded-xl transition-all text-left cursor-pointer group"
            >
              <ShieldCheck className="w-4 h-4 text-purple-600 mb-1 group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-slate-800 text-xs">Admin</span>
              <span className="text-[10px] text-slate-400 font-mono">admin123</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('faculty@docs.edu', 'faculty123')}
              className="flex flex-col items-center justify-center p-2.5 bg-slate-50/80 hover:bg-emerald-50/50 hover:border-emerald-200 border border-slate-200/90 rounded-xl transition-all text-left cursor-pointer group"
            >
              <UserCheck className="w-4 h-4 text-emerald-600 mb-1 group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-slate-800 text-xs">Faculty</span>
              <span className="text-[10px] text-slate-400 font-mono">faculty123</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('student@docs.edu', 'student123')}
              className="flex flex-col items-center justify-center p-2.5 bg-slate-50/80 hover:bg-indigo-50/50 hover:border-indigo-200 border border-slate-200/90 rounded-xl transition-all text-left cursor-pointer group"
            >
              <GraduationCap className="w-4 h-4 text-indigo-600 mb-1 group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-slate-800 text-xs">Student</span>
              <span className="text-[10px] text-slate-400 font-mono">student123</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
