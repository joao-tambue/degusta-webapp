import { authService } from "@/services/auth.service";
import { api } from "@/lib/axions";

jest.mock("@/lib/axions", () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

const mockedApi = jest.mocked(api);

const mockUseAuthStore = {
  getState: jest.fn(),
};

jest.mock("@/store/useAuthStore", () => ({
  useAuthStore: mockUseAuthStore,
}));

jest.mock("@/utils/permissions/roleMap", () => ({
  resolveRole: (r: string | null) => r,
}));

describe("authService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("register", () => {
    it("posts register data", async () => {
      mockedApi.post.mockResolvedValue({});

      const payload = { name: "User", phone: "923456789", email: "u@test.com", password: "123456" };
      await authService.register(payload);

      expect(mockedApi.post).toHaveBeenCalledWith("/auth/admin/register/", payload);
    });
  });

  describe("login", () => {
    it("posts credentials and resolves role", async () => {
      mockedApi.post.mockResolvedValue({
        data: { access: "access-token", refresh: "refresh-token", role: "ADMIN" },
      });

      const result = await authService.login({ phone: "923456789", password: "123456" });

      expect(result).toEqual({ access: "access-token", refresh: "refresh-token", role: "ADMIN" });
      expect(mockedApi.post).toHaveBeenCalledWith("/auth/admin/login/", {
        phone: "923456789", password: "123456",
      });
    });

    it("handles null role", async () => {
      mockedApi.post.mockResolvedValue({
        data: { access: "token", refresh: "refresh", role: null },
      });

      const result = await authService.login({ phone: "923456789", password: "123456" });
      expect(result.role).toBeNull();
    });
  });

  describe("getMe", () => {
    it("fetches current user without token", async () => {
      const mockUser = { id: 1, name: "Admin", role: "SUPERADMIN", phone: "923456789", email: "admin@test.com" };
      mockedApi.get.mockResolvedValue({ data: mockUser });

      const result = await authService.getMe();

      expect(result).toEqual(mockUser);
      expect(mockedApi.get).toHaveBeenCalledWith("/auth/me/", { headers: undefined });
    });

    it("fetches current user with bearer token", async () => {
      mockedApi.get.mockResolvedValue({ data: { id: 1, name: "Admin", role: "SUPERADMIN" } });

      await authService.getMe("my-token");

      expect(mockedApi.get).toHaveBeenCalledWith("/auth/me/", {
        headers: { Authorization: "Bearer my-token" },
      });
    });
  });

  describe("logout", () => {
    it("throws when refresh token is missing", async () => {
      mockUseAuthStore.getState.mockReturnValue({ refreshToken: null });

      await expect(authService.logout()).rejects.toThrow("Refresh token not found");
    });

    it("posts logout with refresh token", async () => {
      mockUseAuthStore.getState.mockReturnValue({ refreshToken: "valid-refresh" });
      mockedApi.post.mockResolvedValue({});

      await authService.logout();

      expect(mockedApi.post).toHaveBeenCalledWith("/auth/logout/", {
        refresh: "valid-refresh",
      });
    });
  });

  describe("refreshToken", () => {
    it("posts refresh token and returns new access", async () => {
      mockedApi.post.mockResolvedValue({
        data: { access: "new-access-token" },
      });

      const result = await authService.refreshToken("old-refresh");

      expect(result).toEqual({ access: "new-access-token" });
      expect(mockedApi.post).toHaveBeenCalledWith("/auth/token/refresh/", {
        refresh: "old-refresh",
      });
    });
  });

  describe("password reset", () => {
    it("requests the code by phone", async () => {
      mockedApi.post.mockResolvedValue({});
      await authService.requestPasswordReset("923456789");

      expect(mockedApi.post).toHaveBeenCalledWith(
        "/auth/password-reset-request-sms/",
        { phone: "923456789" },
      );
    });

    it("exchanges the code for a reset token", async () => {
      mockedApi.post.mockResolvedValue({ data: { reset_token: "token" } });

      await expect(
        authService.verifyResetCode("923456789", "482913"),
      ).resolves.toBe("token");
      expect(mockedApi.post).toHaveBeenCalledWith(
        "/auth/password-reset-verify/",
        { phone: "923456789", code: "482913" },
      );
    });

    it("sends the new password with the reset token", async () => {
      mockedApi.post.mockResolvedValue({});
      await authService.confirmPasswordReset("token", "Kizomba#2027");

      expect(mockedApi.post).toHaveBeenCalledWith(
        "/auth/password-reset-confirm/",
        { reset_token: "token", new_password: "Kizomba#2027" },
      );
    });
  });
});
