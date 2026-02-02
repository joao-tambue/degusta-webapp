"use client";

import { create } from "zustand";
import api from "@/services/api";
import type { AxiosError } from "axios";
import toast from "react-hot-toast";
import { Role } from "@/utils/permissions";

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
  isAuthenticated: boolean;
  error: string | null;

  login: (data: { phone: string; password: string }) => Promise<void>;
  getUser: () => Promise<void>;
  logout: () => void;
  initializeAuth: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  loading: false,
  isAuthInitialized: false,
  isAuthenticated: false,
  error: null,

  initializeAuth: () => {
    if (typeof window === "undefined") return;

    const accessToken = localStorage.getItem("accessToken");
    const refreshToken = localStorage.getItem("refreshToken");

    set({
      accessToken,
      refreshToken,
      isAuthenticated: Boolean(accessToken),
      isAuthInitialized: true,
    });

    if (accessToken) {
      get().getUser();
    }
  },

  login: async (data) => {
    set({ loading: true, error: null });

    try {
      const { data: response } = await api.post("/auth/admin/login/", data);
      const { access, refresh } = response;

      localStorage.setItem("accessToken", access);
      localStorage.setItem("refreshToken", refresh);

      set({
        accessToken: access,
        refreshToken: refresh,
        isAuthenticated: true,
        loading: false,
      });

      toast.success("Login feito com sucesso 🚀");
    } catch (error) {
      const msg = "Telefone ou senha inválidos.";
      set({ error: msg, loading: false });
      toast.error(msg);
    }
  },

  getUser: async () => {
    try {
      const token = get().accessToken;
      if (!token) return;

      const { data } = await api.get("/auth/me/", {
        headers: { Authorization: `Bearer ${token}` },
      });

      set({ user: data });
    } catch {
      get().logout();
    }
  },

  logout: () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isAuthInitialized: true,
    });
  },
}));
