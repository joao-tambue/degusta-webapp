"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../store/auth.store";

/**
 * Exposes auth state + actions and handles redirect
 * when the user becomes authenticated.
 */
export function useAuth(redirectTo?: string) {
  const router = useRouter();

  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);
  const error = useAuthStore((s) => s.error);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthInitialized = useAuthStore((s) => s.isAuthInitialized);

  const login = useAuthStore((s) => s.login);
  const logout = useAuthStore((s) => s.logout);
  const register = useAuthStore((s) => s.register);
  const initializeAuth = useAuthStore((s) => s.initializeAuth);

  useEffect(() => {
    if (isAuthenticated && redirectTo) {
      router.push(redirectTo);
    }
  }, [isAuthenticated, redirectTo, router]);

  return {
    user,
    loading,
    error,
    isAuthenticated,
    isAuthInitialized,
    login,
    logout,
    register,
    initializeAuth,
  };
}
