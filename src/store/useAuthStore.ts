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
  try { 
    const axiosErr = error as AxiosError; 
    if (axiosErr?.isAxiosError) { 
      return ( 
        (axiosErr.response && (
          axiosErr.response.data as { 
            message: string 
          })?.message) || axiosErr.message || null ); 
        } 
      } catch {
           // fallthrough 
      } return null; 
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
  isAuthenticated: boolean;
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

  register: async (data) => {
    set({ loading: true, error: null }); 
    try { 
      const response = await api.post("/auth/admin/register/", data); 
      set({ user: response.data, loading: false }); 
      toast.success("Conta criada com sucesso! 🚀"); 
      // console.log("Usuário registrado:", response.data); 
      } catch (error: unknown) { 
        const msg = getErrorMessage(error) || "Erro ao registrar usuário."; 
        set({ error: msg, loading: false }); 
        toast.error(msg); 
        console.error("Erro no register:", msg);
      } 
    },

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

  login: async (credentials) => {
    set({ loading: true, error: null });

    try {
      const { data } = await api.post("/auth/admin/login/", credentials);

      const accessToken = data.access;
      const refreshToken = data.refresh;

      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", refreshToken);

      set({
        accessToken,
        refreshToken,
        isAuthenticated: true,
        loading: false,
      });

      toast.success("Login feito com sucesso 🚀");
    } catch (error) {
      const message = "Telefone ou senha inválidos.";

      set({
        error: message,
        loading: false,
        isAuthenticated: false,
      });

      toast.error(message);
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
