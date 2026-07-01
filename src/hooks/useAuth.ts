"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { notify } from "@/lib/notification";

import { authService } from "@/services/auth.service";
import { adminService } from "@/services/admin.service";
import { useAuthStore } from "@/store/useAuthStore";
import { LoginFormData } from "@/schemas/login.schema";
import { RegisterFormData } from "@/schemas/register.schema";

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
  clearSession();
  try {
    const { access, refresh } = await authService.login(credentials);
    const user = await authService.getMe(access);
    setSession(access, refresh, user);
    notify.success("Login realizado com sucesso!");
    if (redirectTo) router.push(redirectTo);
  } catch (error: unknown) {
    const err = error as {
      response?: { data?: { detail?: string; message?: string } };
    };
    const message =
      err?.response?.data?.detail ??
      err?.response?.data?.message ??
      "Credenciais inválidas. Tente novamente.";
    notify.error(message);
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

  const register = async (data: RegisterFormData) => {
    setLoading(true);
    try {
      await adminService.register({
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
      });
      notify.success("Conta criada com sucesso! Faça login.");
      router.push("/login");
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { detail?: string; message?: string } };
      };
      const message =
        err?.response?.data?.detail ??
        err?.response?.data?.message ??
        "Erro ao criar conta. Tente novamente.";
      notify.error(message);
    } finally {
      setLoading(false);
    }
  };

  return { login, register, logout, loading };
}