import { useAuthStore } from "@/store/useAuthStore";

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

beforeEach(() => {
  useAuthStore.setState({
    accessToken: null,
    refreshToken: null,
    user: null,
  });
});

describe("useAuthStore", () => {
  it("initializes with null values", () => {
    const state = useAuthStore.getState();
    expect(state.accessToken).toBeNull();
    expect(state.refreshToken).toBeNull();
    expect(state.user).toBeNull();
  });

  describe("setSession", () => {
    it("sets tokens and user", () => {
      useAuthStore.getState().setSession("access-123", "refresh-456", mockUser);

      const state = useAuthStore.getState();
      expect(state.accessToken).toBe("access-123");
      expect(state.refreshToken).toBe("refresh-456");
      expect(state.user).toEqual(mockUser);
    });

    it("replaces previous session", () => {
      useAuthStore.getState().setSession("old", "old", mockUser);
      useAuthStore.getState().setSession("new", "new", {
        ...mockUser,
        id: 2,
        role: "ADMIN",
      });

      const state = useAuthStore.getState();
      expect(state.accessToken).toBe("new");
      expect(state.user?.id).toBe(2);
      expect(state.user?.role).toBe("ADMIN");
    });
  });

  describe("logout", () => {
    it("clears tokens and user", () => {
      useAuthStore.getState().setSession("access", "refresh", mockUser);
      useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.accessToken).toBeNull();
      expect(state.refreshToken).toBeNull();
      expect(state.user).toBeNull();
    });

    it("is safe to call when already logged out", () => {
      useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.accessToken).toBeNull();
      expect(state.user).toBeNull();
    });
  });

  describe("selectors", () => {
    const { selectUser, selectAccessToken, selectIsAuthenticated } =
      jest.requireActual("@/store/useAuthStore");

    it("selectUser returns user", () => {
      useAuthStore.getState().setSession("t", "r", mockUser);
      expect(selectUser(useAuthStore.getState())).toEqual(mockUser);
    });

    it("selectUser returns null when no user", () => {
      expect(selectUser(useAuthStore.getState())).toBeNull();
    });

    it("selectAccessToken returns token", () => {
      useAuthStore.getState().setSession("tok", "ref", mockUser);
      expect(selectAccessToken(useAuthStore.getState())).toBe("tok");
    });

    it("selectAccessToken returns null when no token", () => {
      expect(selectAccessToken(useAuthStore.getState())).toBeNull();
    });

    it("selectIsAuthenticated returns false when no token", () => {
      expect(selectIsAuthenticated(useAuthStore.getState())).toBe(false);
    });

    it("selectIsAuthenticated returns true when token exists", () => {
      useAuthStore.getState().setSession("tok", "ref", mockUser);
      expect(selectIsAuthenticated(useAuthStore.getState())).toBe(true);
    });
  });
});
