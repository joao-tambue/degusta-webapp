import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface User {
  id: number;
  email: string;
  name: string;
  phone: string;
  cargo: string | null;
  profile_picture?: string | null;
  is_active: boolean;
  data_joined: string;
  role: string | null;
  permissions?: string[];
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;

  setSession: (accessToken: string, refreshToken: string, user: User) => void;
  updateUser: (change: Partial<User>) => void;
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

      updateUser: (change) =>
        set(({ user }) => ({ user: user && { ...user, ...change } })),

      logout: () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("degusta:auth");
  }
  set({ accessToken: null, refreshToken: null, user: null });
},
    }),
    {
      name: "degusta:auth",
      storage: createJSONStorage(() => localStorage),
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