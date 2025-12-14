'use client';

import { getCurrentUser } from 'aws-amplify/auth';
import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Sidebar from './Sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  // Only check auth for non-login pages
  React.useEffect(() => {
    if (pathname === '/login') {
      return;
    }

    const checkAuth = async () => {
      try {
        await getCurrentUser();
      } catch (error) {
        router.push('/login');
      }
    };
    checkAuth();
  }, [router, pathname]);

  // If login page, don't show sidebar
  if (pathname === '/login') {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen">
      {/* Mobile menu button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-white shadow-lg"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
        </svg>
      </button>

      {/* Sidebar for mobile */}
      <div className={`fixed inset-0 z-40 lg:hidden ${isMobileMenuOpen ? 'block' : 'hidden'}`}>
        <div className="absolute inset-0 bg-black opacity-50" onClick={() => setIsMobileMenuOpen(false)}></div>
        <div className="absolute inset-y-0 left-0 w-64 bg-white">
          <Sidebar />
        </div>
      </div>

      {/* Sidebar for desktop */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-auto bg-gray-50 px-4 py-6 lg:px-8">
        <div className="mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}