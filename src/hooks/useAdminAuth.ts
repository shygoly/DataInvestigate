// src/hooks/useAdminAuth.ts
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface AdminAuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export function useAdminAuth(redirectOnUnauth: boolean = true) {
  const router = useRouter();
  const [state, setState] = useState<AdminAuthState>({
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  const checkAuth = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/session');

      if (response.ok) {
        setState({
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      } else {
        setState({
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });

        if (redirectOnUnauth) {
          router.push('/admin/login');
        }
      }
    } catch {
      setState({
        isAuthenticated: false,
        isLoading: false,
        error: 'Failed to check authentication',
      });

      if (redirectOnUnauth) {
        router.push('/admin/login');
      }
    }
  }, [redirectOnUnauth, router]);

  // Check authentication status on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = useCallback(async (email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setState({
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
        router.push('/admin');
        return { success: true };
      } else {
        setState({
          isAuthenticated: false,
          isLoading: false,
          error: data.message || 'Login failed',
        });
        return { success: false, error: data.message || 'Login failed' };
      }
    } catch {
      const errorMessage = 'Network error. Please try again.';
      setState({
        isAuthenticated: false,
        isLoading: false,
        error: errorMessage,
      });
      return { success: false, error: errorMessage };
    }
  }, [router]);

  const logout = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true }));

    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
      });
    } catch {
      // Ignore logout errors
    }

    setState({
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });

    router.push('/admin/login');
  }, [router]);

  return {
    ...state,
    login,
    logout,
    checkAuth,
  };
}
