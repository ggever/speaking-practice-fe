'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { getCurrentUser, fetchUserAttributes } from 'aws-amplify/auth';
import { useDispatch, useSelector } from 'react-redux';
import { loginSuccess } from '@/store/authSlice';
import { RootState } from '@/store/store';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();
  const [isChecking, setIsChecking] = useState(true);
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  useEffect(() => {
    const checkAuth = async () => {
      // Public routes that don't require authentication
      const publicRoutes = ['/login'];
      
      if (publicRoutes.includes(pathname)) {
        setIsChecking(false);
        return;
      }

      try {
        // Always check token validity with Cognito
        const user = await getCurrentUser();
        
        if (user) {
          // Check if we have cached email
          const cachedEmail = localStorage.getItem('userEmail');
          
          if (cachedEmail) {
            // Use cached email to avoid fetching attributes again
            dispatch(loginSuccess({ user: { email: cachedEmail } }));
          } else {
            // First time login, fetch full attributes and cache email
            const userAttributes = await fetchUserAttributes();
            const email = userAttributes.email;
            
            if (email) {
              localStorage.setItem('userEmail', email);
            }
            
            dispatch(loginSuccess({ user: userAttributes }));
          }
          
          setIsChecking(false);
        } else {
          // No user found, redirect to login
          localStorage.removeItem('userEmail');
          router.push('/login');
        }
      } catch (error) {
        // Token expired or not authenticated, redirect to login
        console.log('Authentication failed, redirecting to login');
        localStorage.removeItem('userEmail');
        router.push('/login');
      }
    };

    checkAuth();
  }, [pathname, router, dispatch]);

  // Show loading state while checking authentication
  if (isChecking && pathname !== '/login') {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang kiểm tra đăng nhập...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
