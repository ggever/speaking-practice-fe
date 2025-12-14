'use client';

import { Amplify } from 'aws-amplify';
import { Provider } from 'react-redux';
import { store } from '@/store/store';
import { awsConfig } from '@/lib/aws-config';
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from '@/components/layout/Header';
import MainContent from '@/components/layout/MainContent';
import AuthGuard from '@/components/AuthGuard';
import { usePathname } from 'next/navigation';

Amplify.configure(awsConfig);

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/login';

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Header />
      <MainContent>
        {children}
      </MainContent>
    </div>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans`}>
        <Provider store={store}>
          <AuthGuard>
            <LayoutContent>
              {children}
            </LayoutContent>
          </AuthGuard>
        </Provider>
      </body>
    </html>
  );
}