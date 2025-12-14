'use client';

import React from 'react';
import { signInWithRedirect, getCurrentUser, fetchUserAttributes } from 'aws-amplify/auth';
import { useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { loginSuccess, loginFailure } from '@/store/authSlice';
import { awsConfig } from '@/lib/aws-config';

export default function LoginPage() {
  const dispatch = useDispatch();
  const router = useRouter();

  // Check auth status when component mounts
  React.useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await getCurrentUser();
        if (user) {
          const userAttributes = await fetchUserAttributes();
          dispatch(loginSuccess({ user: userAttributes }));
          router.push('/');
        }
      } catch (error) {
        // No authenticated user, stay on login page
      }
    };
    checkAuth();
  }, [dispatch, router]);

  const handleGoogleLogin = async () => {
    try {
      await signInWithRedirect({ 
        provider: 'Google'
      });
    } catch (error: any) {
      dispatch(loginFailure(error?.message || 'Sign in failed'));
    }
  };

  React.useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Check if this is a redirect from Cognito with authorization code
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        
        if (code) {
          // Amplify should automatically handle the code exchange via handleRedirectSignIn
          // This ensures tokens are properly stored
          await getCurrentUser();
        }
        
        // Try to get current user to check if already authenticated
        const user = await getCurrentUser();
        if (user) {
          const userAttributes = await fetchUserAttributes();
          dispatch(loginSuccess({ user: userAttributes }));
          router.push('/');
        }
      } catch (error) {
        // No authenticated user, stay on login page
      }
    };

    if (typeof window !== 'undefined') {
      handleAuthCallback();
    }
  }, [dispatch, router]);

  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-gray-100">
      <h1 className="text-5xl font-bold text-gray-800 mb-4">
        IELTS Speaking Practice
      </h1>
      <p className="text-lg text-gray-600 mb-8">
        Luyện tập kỹ năng nói IELTS miễn phí
      </p>
      <div className="flex gap-4">
        <button
          onClick={handleGoogleLogin}
          className="bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Đăng nhập với Google
        </button>
        <a
          href={`https://${awsConfig.oauth.domain}/login?client_id=${awsConfig.aws_user_pools_web_client_id}&response_type=code&scope=email+openid+profile&redirect_uri=${encodeURIComponent(awsConfig.oauth.redirectSignIn)}`}
          className="bg-gray-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-700 transition-colors"
        >
          Test Cognito Login
        </a>
      </div>
    </div>
  );
}