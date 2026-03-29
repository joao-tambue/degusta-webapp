import type { Role } from "@/utils/permissions";

export interface User {
  id: string;
  phone: string;
  name?: string;
  [key: string]: unknown;
  role: Role;
  email?: string;
}

export interface LoginCredentials {
  phone: string;
  password: string;
}

export interface RegisterData {
  phone: string;
  password: string;
  name?: string;
  [key: string]: unknown;
}

export interface AuthTokens {
  accessToken: string | null;
  refreshToken: string | null;
}

export interface AuthState extends AuthTokens {
  user: User | null;
  loading: boolean;
  isAuthInitialized: boolean;
  isAuthenticated: boolean;
  error: string | null;

  register: (data: RegisterData) => Promise<void>;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  getUser: () => Promise<void>;
  initializeAuth: () => void;
}
