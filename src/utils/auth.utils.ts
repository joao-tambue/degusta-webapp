import type { AxiosError } from "axios";
import type { User } from "../types/auth.types";

export function getErrorMessage(error: unknown): string | null {
  if (!error) return null;
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;

  try {
    const axiosErr = error as AxiosError;
    if (axiosErr?.isAxiosError) {
      return (
        (axiosErr.response &&
          (axiosErr.response.data as { message: string })?.message) ||
        axiosErr.message ||
        null
      );
    }
  } catch {
    // fallthrough
  }

  return null;
}

export const TOKEN_KEYS = {
  ACCESS: "accessToken",
  REFRESH: "refreshToken",
} as const;

export function saveTokens(accessToken: string, refreshToken: string): void {
  localStorage.setItem(TOKEN_KEYS.ACCESS, accessToken);
  localStorage.setItem(TOKEN_KEYS.REFRESH, refreshToken);
}

export function clearTokens(): void {
  localStorage.removeItem(TOKEN_KEYS.ACCESS);
  localStorage.removeItem(TOKEN_KEYS.REFRESH);
}

export function loadTokens(): {
  accessToken: string | null;
  refreshToken: string | null;
} {
  return {
    accessToken: localStorage.getItem(TOKEN_KEYS.ACCESS),
    refreshToken: localStorage.getItem(TOKEN_KEYS.REFRESH),
  };
}

export const saveUser = (user: User) => {
  localStorage.setItem("user", JSON.stringify(user));
};

export const loadUser = (): User | null => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const clearUser = () => {
  localStorage.removeItem("user");
};