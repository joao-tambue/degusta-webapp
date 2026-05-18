"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/useAuthStore";
import { LoginFormData } from "@/schemas/login.schema";

/**
 * @param redirectTo  Route to push after a successful login (optional).
 *
 * Usage in LoginForm:
 *   const { login, logout, loading } = useAuth("/dashboard");
 */
export function useAuth(redirectTo?: string) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const setSession = useAuthStore((s) => s.setSession);
  const clearSession = useAuthStore((s) => s.logout);

  const login = async (credentials: LoginFormData) => {
    setLoading(true);
    try {
      const { access, refresh } = await authService.login(credentials);

      useAuthStore.setState({ accessToken: access, refreshToken: refresh });

      const user = await authService.getMe();

      setSession(access, refresh, user);

      toast.success("Login realizado com sucesso!");

      if (redirectTo) {
        router.push(redirectTo);
      }
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { detail?: string; message?: string } };
      };

      console.log("Login error:", err);

      const message =
        err?.response?.data?.detail ??
        err?.response?.data?.message ??
        "Credenciais inválidas. Tente novamente.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };


  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout();
    } catch {
    } finally {
      clearSession();
      setLoading(false);
      router.push("/login");
    }
  };

  return { login, logout, loading };
}