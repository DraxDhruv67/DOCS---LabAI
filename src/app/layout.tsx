import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DOCS V1 — Academic Laboratory Platform',
  description: 'Digital Academic Laboratory & Coding Workspace for Institutions',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
