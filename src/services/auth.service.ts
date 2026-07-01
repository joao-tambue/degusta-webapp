import { api } from "@/lib/axions";
import { LoginFormData } from "@/schemas/login.schema";
import { RegisterFormData } from "@/schemas/register.schema";
import { User } from "@/store/useAuthStore";
import { resolveRole } from "@/utils/permissions/roleMap";

export interface LoginResponse {
  access: string;
  refresh: string;
  role: string | null;
}

export interface RefreshTokenResponse {
  access: string;
}

export const authService = {
  register: async (data: RegisterFormData): Promise<void> => {
    await api.post("/auth/admin/register/", data);
  },

  login: async (credentials: LoginFormData): Promise<LoginResponse> => {
    const { data } = await api.post<LoginResponse>("/auth/admin/login/", credentials);
    return {
      ...data,
      role: resolveRole(data.role) as LoginResponse["role"],
    };
  },

  getMe: async (token?: string): Promise<User> => {
    const { data } = await api.get<User>("/auth/me/", {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return {
      ...data,
      role: resolveRole(data.role) as User["role"],
    };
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