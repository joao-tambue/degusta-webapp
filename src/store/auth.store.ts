"use client";

import { create } from "zustand";
import toast from "react-hot-toast";

import { authService } from "../services/auth.service";
import {
  getErrorMessage,
  saveTokens,
  clearTokens,
  loadTokens,
  loadUser,
  saveUser,
  clearUser,
} from "../utils/auth.utils";
import type { AuthState } from "../types/auth.types";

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

    const { accessToken, refreshToken } = loadTokens();
    const user = loadUser();

    set({
      accessToken,
      refreshToken,
      user,
      isAuthenticated: Boolean(accessToken),
      // isAuthInitialized: true,
    });

    if (accessToken) {
      get().getUser();
    } else {
      set({ isAuthInitialized: true });
    }
  },

  register: async (data) => {
    set({ loading: true, error: null });
    try {
      const user = await authService.register(data);
      set({ user, loading: false });
      toast.success("Conta criada com sucesso! 🚀");
    } catch (error: unknown) {
      const msg = getErrorMessage(error) ?? "Erro ao registrar usuário.";
      set({ error: msg, loading: false });
      toast.error(msg);
    }
  },

  login: async (credentials) => {
    set({ loading: true, error: null });
    try {
      const { access, refresh, user } = await authService.login(credentials);

      saveTokens(access, refresh);
      saveUser(user);

      set({
        accessToken: access,
        refreshToken: refresh,
        user,
        isAuthenticated: true,
        loading: false,
      });

      toast.success("Login feito com sucesso 🚀");
    } catch {
      const message = "Telefone ou senha inválidos.";
      set({ error: message, loading: false, isAuthenticated: false });
      toast.error(message);
    }
  },

  getUser: async () => {
    const token = get().accessToken;
    if (!token) return;

    try {
      const user = await authService.getMe(token);
      saveUser(user);
      set({ user, isAuthInitialized: true });
    } catch {
      get().logout();
    }
  },

  logout: () => {
    clearTokens();
    clearUser();
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isAuthInitialized: true,
    });
  },
}));
