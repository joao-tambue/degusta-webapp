import { renderHook, act } from "@testing-library/react";
import { useAuth } from "@/hooks/useAuth";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/useAuthStore";

const mockPush = jest.fn();
const mockNotifySuccess = jest.fn();
const mockNotifyError = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock("@/lib/notification", () => ({
  notify: {
    success: (...args: unknown[]) => mockNotifySuccess(...args),
    error: (...args: unknown[]) => mockNotifyError(...args),
  },
}));

jest.mock("@/services/auth.service", () => ({
  authService: {
    register: jest.fn(),
    login: jest.fn(),
    getMe: jest.fn(),
    logout: jest.fn(),
  },
}));

function resetAuthStore() {
  useAuthStore.setState({
    accessToken: null,
    refreshToken: null,
    user: null,
  });
}

const mockUser = {
  id: 1,
  name: "Admin Teste",
  email: "admin@test.com",
  phone: "923456789",
  cargo: null,
  is_active: true,
  data_joined: "2026-01-01T00:00:00Z",
  role: "SUPERADMIN",
};

describe("useAuth", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetAuthStore();
  });

  describe("register", () => {
    const registerData = {
      name: "Novo User",
      phone: "923456789",
      email: "novo@test.com",
      password: "123456",
    };

    it("registers successfully and shows success toast", async () => {
      (authService.register as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.register(registerData);
      });

      expect(authService.register).toHaveBeenCalledWith(registerData);
      expect(mockNotifySuccess).toHaveBeenCalledWith("Conta criada com sucesso!");
      expect(result.current.loading).toBe(false);
    });

    it("shows error toast when registration fails", async () => {
      const apiError = {
        response: { data: { detail: "Telefone já registado" } },
      };
      (authService.register as jest.Mock).mockRejectedValue(apiError);

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.register(registerData);
      });

      expect(mockNotifyError).toHaveBeenCalledWith("Telefone já registado");
      expect(result.current.loading).toBe(false);
    });

    it("shows generic error toast when no detail in response", async () => {
      (authService.register as jest.Mock).mockRejectedValue(new Error("Erro"));

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.register(registerData);
      });

      expect(mockNotifyError).toHaveBeenCalledWith("Erro ao criar conta.");
      expect(result.current.loading).toBe(false);
    });
  });

  describe("login", () => {
    const credentials = { phone: "923456789", password: "123456" };
    const loginResponse = {
      access: "access-token",
      refresh: "refresh-token",
      role: "SUPERADMIN",
    };

    it("logs in successfully, sets session and redirects", async () => {
      (authService.login as jest.Mock).mockResolvedValue(loginResponse);
      (authService.getMe as jest.Mock).mockResolvedValue(mockUser);

      const { result } = renderHook(() => useAuth("/dashboard"));

      await act(async () => {
        await result.current.login(credentials);
      });

      expect(authService.login).toHaveBeenCalledWith(credentials);
      expect(authService.getMe).toHaveBeenCalledWith("access-token");
      expect(useAuthStore.getState().accessToken).toBe("access-token");
      expect(useAuthStore.getState().refreshToken).toBe("refresh-token");
      expect(useAuthStore.getState().user).toEqual(mockUser);
      expect(mockNotifySuccess).toHaveBeenCalledWith("Login realizado com sucesso!");
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
      expect(result.current.loading).toBe(false);
    });

    it("falls back to login role when user.role is empty", async () => {
      (authService.login as jest.Mock).mockResolvedValue(loginResponse);
      (authService.getMe as jest.Mock).mockResolvedValue({
        ...mockUser,
        role: null,
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.login(credentials);
      });

      expect(useAuthStore.getState().user?.role).toBe("SUPERADMIN");
      expect(result.current.loading).toBe(false);
    });

    it("shows error toast on login failure with detail", async () => {
      (authService.login as jest.Mock).mockRejectedValue({
        response: { data: { detail: "Credenciais inválidas" } },
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.login(credentials);
      });

      expect(mockNotifyError).toHaveBeenCalledWith("Credenciais inválidas");
      expect(result.current.loading).toBe(false);
    });

    it("shows error toast on login failure with message", async () => {
      (authService.login as jest.Mock).mockRejectedValue({
        response: { data: { message: "Conta desativada" } },
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.login(credentials);
      });

      expect(mockNotifyError).toHaveBeenCalledWith("Conta desativada");
      expect(result.current.loading).toBe(false);
    });

    it("shows default error message on unknown error", async () => {
      (authService.login as jest.Mock).mockRejectedValue({
        response: { data: {} },
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.login(credentials);
      });

      expect(mockNotifyError).toHaveBeenCalledWith(
        "Credenciais inválidas. Tente novamente.",
      );
      expect(result.current.loading).toBe(false);
    });
  });

  describe("logout", () => {
    it("logs out, clears session and redirects to login", async () => {
      useAuthStore.setState({
        accessToken: "token",
        refreshToken: "refresh",
        user: mockUser,
      });

      (authService.logout as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.logout();
      });

      expect(authService.logout).toHaveBeenCalled();
      expect(useAuthStore.getState().accessToken).toBeNull();
      expect(useAuthStore.getState().user).toBeNull();
      expect(mockPush).toHaveBeenCalledWith("/login");
      expect(result.current.loading).toBe(false);
    });

    it("clears session even when logout API fails", async () => {
      useAuthStore.setState({
        accessToken: "token",
        refreshToken: "refresh",
        user: mockUser,
      });

      (authService.logout as jest.Mock).mockRejectedValue(new Error("Erro"));

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.logout();
      });

      expect(useAuthStore.getState().accessToken).toBeNull();
      expect(useAuthStore.getState().user).toBeNull();
      expect(mockPush).toHaveBeenCalledWith("/login");
      expect(result.current.loading).toBe(false);
    });
  });

  describe("user state", () => {
    it("returns null user when not authenticated", () => {
      const { result } = renderHook(() => useAuth());
      expect(result.current.user).toBeNull();
    });

    it("returns user when authenticated", () => {
      useAuthStore.setState({
        accessToken: "token",
        refreshToken: "refresh",
        user: mockUser,
      });

      const { result } = renderHook(() => useAuth());
      expect(result.current.user).toEqual(mockUser);
    });
  });
});
