import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface UserRole {
  id: number;
  name: "ADMIN" | "SUPERADMIN";
}

export interface User {
  id: number;
  email: string;
  name: string;
  phone: string;
  cargo: string | null;
  is_active: boolean;
  data_joined: string;
  role: UserRole | null;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;

  setSession: (accessToken: string, refreshToken: string, user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,

      setSession: (accessToken, refreshToken, user) =>
        set({ accessToken, refreshToken, user }),

      logout: () =>
        set({ accessToken: null, refreshToken: null, user: null }),
    }),
    {
      name: "degusta:auth",
      storage: createJSONStorage(() => localStorage),
      // Only persist tokens and user — nothing else
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
      }),
    },
  ),
);

export const selectUser = (s: AuthState) => s.user;
export const selectAccessToken = (s: AuthState) => s.accessToken;
export const selectIsAuthenticated = (s: AuthState) => !!s.accessToken;