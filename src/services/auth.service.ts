import { api } from "@/lib/axions";
import { LoginFormData } from "@/schemas/login.schema";
import { User } from "@/store/useAuthStore";

export interface LoginResponse {
  access: string;
  refresh: string;
  role: "ADMIN" | "SUPERADMIN" | null;
}

export interface RefreshTokenResponse {
  access: string;
}

export const authService = {
  login: async (credentials: LoginFormData): Promise<LoginResponse> => {
    const { data } = await api.post<LoginResponse>(
      "/auth/admin/login/",
      credentials,
    );
    return data;
  },

  getMe: async (): Promise<User> => {
    const { data } = await api.get<User>("/auth/me/");
    console.log("User data fetched:", data);
    return data;
  },

  logout: async (): Promise<void> => {
    const { useAuthStore } = await import("@/store/useAuthStore");

    const refreshToken = useAuthStore.getState().refreshToken;

    if (!refreshToken) {
      throw new Error("Refresh token not found");
    }

    await api.post("/auth/logout/", {
      refresh: refreshToken,
    });
  },

  refreshToken: async (refresh: string): Promise<RefreshTokenResponse> => {
    const { data } = await api.post<RefreshTokenResponse>(
      "/auth/token/refresh/",
      { refresh },
    );
    return data;
  },
};