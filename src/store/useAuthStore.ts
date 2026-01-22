"use client";

import { create } from "zustand";
import api from "@/services/api";
import type { AxiosError } from "axios";
import toast from "react-hot-toast";
import { Role } from "@/utils/permissions";

function getErrorMessage(error: unknown): string | null {
  if (!error) return null;
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;

  // axios error shape
  try {
    const axiosErr = error as AxiosError;
    if (axiosErr?.isAxiosError) {
      return (
        (axiosErr.response && (axiosErr.response.data as { message: string })?.message) ||
        axiosErr.message ||
        null
      );
    }
  } catch {
    // fallthrough
  }

  return null;
}

interface User {
  name?: string;
  email?: string;
  phone?: string;
  role: Role;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  loading: boolean;
  isAuthInitialized: boolean;
  error: string | null;
  register: (data: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<void>;
  login: (data: { phone: string; password: string }) => Promise<void>;
  getUser: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  loading: false,
  isAuthInitialized: false,
  error: null,

  // REGISTRO
  register: async (data) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post("/auth/admin/register/", data);
      set({ user: response.data, loading: false });
      toast.success("Conta criada com sucesso! 🚀");
      console.log("Usuário registrado:", response.data);
    } catch (error: unknown) {
      const msg = getErrorMessage(error) || "Erro ao registrar usuário.";
      set({ error: msg, loading: false });
      toast.error(msg);
      console.error("Erro no register:", msg);
    }
  },

  // LOGIN
  login: async (data) => {
  set({ loading: true, error: null });
  try {
    const response = await api.post("/auth/admin/login/", data);
    const { access, refresh } = response.data;

    if (typeof window !== "undefined") {
      // Armazena no localStorage
      localStorage.setItem("accessToken", access);
      localStorage.setItem("refreshToken", refresh);

      // Armazena também nos cookies para o middleware conseguir ler
      document.cookie = `token=${access}; path=/; max-age=86400; SameSite=Lax`;
    }

    set({
      accessToken: access,
      refreshToken: refresh,
      loading: false,
    });
    toast.success("Login feito com sucesso! 🎉");

    console.log("Login bem-sucedido:", response.data);
  } catch (error: unknown) {
    const msg = getErrorMessage(error) || "Telefone ou senha inválidos.";
    set({ error: msg, loading: false });
    toast.error(msg);
    console.error("Erro no login:", msg);
  }
},


  // GET USER
  getUser: async () => {
    set({ loading: true, error: null });

    try {
      let token: string | null = null;

      if (typeof window !== "undefined") {
        token = localStorage.getItem("accessToken");
      }

      if (!token) {
        set({ loading: false, isAuthInitialized: true });
        return;
      }

      const response = await api.get("/auth/me/", {
        headers: { Authorization: `Bearer ${token}` },
      });

      set({
      user: response.data,
      loading: false,
      isAuthInitialized: true,
    });
    } catch (error: unknown) {
      const msg = getErrorMessage(error) || "Erro ao buscar informações do usuário";
      set({
        error: msg,
        loading: false,
        isAuthInitialized: true,
      });
    }
  },

  // LOGOUT
  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
    }
    set({ user: null, accessToken: null, refreshToken: null });
  },
}));

// Inicializa tokens no cliente
if (typeof window !== "undefined") {
  const accessToken = localStorage.getItem("accessToken");
  const refreshToken = localStorage.getItem("refreshToken");

  useAuthStore.setState({ accessToken, refreshToken });
}