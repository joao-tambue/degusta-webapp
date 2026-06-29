"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { notify } from "@/lib/notification";

import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/useAuthStore";
import { LoginFormData } from "@/schemas/login.schema";
import { RegisterFormData } from "@/schemas/register.schema";

export function useAuth(redirectTo?: string) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const setSession = useAuthStore((s) => s.setSession);
  const clearSession = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);

  const register = async (data: RegisterFormData) => {
    setLoading(true);
    try {
      await authService.register(data);
      notify.success("Conta criada com sucesso!");
    } catch (error: unknown) {
      const err = error as { response?: { data?: Record<string, unknown> } };
      const msg = err?.response?.data?.detail as string ?? "Erro ao criar conta.";
      notify.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials: LoginFormData) => {
    setLoading(true);
    clearSession();
    try {
      const { access, refresh, role: loginRole } = await authService.login(credentials);
      const user = await authService.getMe(access);

      // getMe pode devolver role null → usar role do login como fallback
      if (!user.role && loginRole) {
        user.role = loginRole;
      }

      setSession(access, refresh, user);
      notify.success("Login realizado com sucesso!");
      if (redirectTo) router.push(redirectTo);
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: Record<string, unknown> };
      };
      const data = err?.response?.data;
      let message = "Credenciais inválidas. Tente novamente.";
      if (data && typeof data === "object") {
        if (typeof data.detail === "string") message = data.detail;
        else if (typeof data.message === "string") message = data.message;
      }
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

  return { login, register, logout, loading, user };
}