import Link from 'next/link';
import { ArrowLeft, ShieldCheck, Cookie, FileText, Mail } from 'lucide-react';

export const metadata = {
  title: 'Privacy, Terms & Cookie Notice',
  description: 'Academic integrity, session cookie, and data handling policy for DOCS V1.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto bg-white border border-slate-200/90 rounded-3xl p-8 sm:p-10 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-5">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Privacy, Academic Integrity &amp; Cookie Notice
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              DOCS V1 — Digital Online Coding System
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-xs font-semibold text-slate-700 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Login
          </Link>
        </div>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            Academic Data &amp; Proctoring
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            DOCS collects institutional profile details (name, academic email, roll/employee ID, department, and batch), submitted source code, test-case results, attendance check-ins, and live practical tab-switch audit events strictly for laboratory instruction, evaluation, and academic integrity enforcement.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Cookie className="w-4 h-4 text-indigo-600" />
            Session Cookies
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            This platform uses a single strictly necessary, HTTP-only authentication cookie (<code className="px-1.5 py-0.5 bg-slate-100 rounded font-mono text-[11px]">docs_token</code>) to keep you signed in securely across roles. No third-party advertising or cross-site tracking cookies are used.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-600" />
            Acceptable Laboratory Use
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Code executed on DOCS runs inside isolated containers with restricted network and resource limits. Attempting to bypass sandboxing, inspect hidden test cases, or circumvent proctoring locks violates institutional academic conduct rules.
          </p>
        </section>

        <section className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-slate-400" />
            <span>
              Need account help or workspace unlock? Contact{' '}
              <a
                href="mailto:support@docs.edu"
                className="text-indigo-600 hover:underline font-medium"
              >
                support@docs.edu
              </a>
            </span>
          </div>
          <span className="text-[11px] text-slate-400">Academic Year 2026–2027</span>
        </section>
      </div>
    </div>
  );
}
