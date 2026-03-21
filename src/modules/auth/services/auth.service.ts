import api from "@/services/api";
import type { LoginCredentials, RegisterData, User } from "../types/auth.types";

interface LoginResponse {
  access: string;
  refresh: string;
  user: User;
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>(
      "/auth/admin/login/",
      credentials,
    );
    return data;
  },

  async register(registerData: RegisterData): Promise<User> {
    const { data } = await api.post<User>(
      "/auth/admin/register/",
      registerData,
    );
    return data;
  },

  async getMe(accessToken: string): Promise<User> {
    const { data } = await api.get<User>("/auth/me/", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return data;
  },
};
