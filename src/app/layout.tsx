import type { Metadata } from 'next';
import './globals.css';

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: 'DOCS V1 — Academic Laboratory Platform',
    template: '%s | DOCS V1',
  },
  description:
    'AI-powered Virtual Programming Environment and Academic Laboratory Management System for computer science practicals, automated grading, and integrity auditing.',
  icons: {
    icon: '/logo.jpg',
    apple: '/logo.jpg',
  },
  openGraph: {
    title: 'DOCS V1 — Academic Laboratory Platform',
    description:
      'Digital Online Coding System for isolated code execution, automated test-case evaluation, plagiarism & AI detection, and live lab proctoring.',
    type: 'website',
    images: [
      {
        url: '/logo.jpg',
        alt: 'DOCS V1 Logo',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'DOCS V1 — Academic Laboratory Platform',
    description:
      'Digital Online Coding System for computer science laboratories and coding assessments.',
    images: ['/logo.jpg'],
  },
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
