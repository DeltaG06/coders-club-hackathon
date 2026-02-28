import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/Sidebar';

export const metadata: Metadata = {
  title: 'ApnaSamadhan — Admin Dashboard',
  description: 'Government grievance management system admin portal',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50">
        <Sidebar />
        <main className="ml-64 min-h-screen flex flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}
