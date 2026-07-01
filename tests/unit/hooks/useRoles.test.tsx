import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { useRoles } from "@/hooks/useRoles";
import { rolesService } from "@/services/roles.service";
import { notify } from "@/lib/notification";
import type { ReactNode } from "react";

jest.mock("@/services/roles.service", () => ({
  rolesService: {
    getAll: jest.fn(),
    getPermissions: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock("@/lib/notification", () => ({
  notify: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

const mockPermissions = [
  { id: 1, codename: "view_dashboard", name: "Ver Dashboard", description: "Acesso ao dashboard" },
  { id: 2, codename: "manage_products", name: "Gerir Produtos", description: "CRUD de produtos" },
  { id: 3, codename: "manage_marketing", name: "Gerir Marketing", description: "Gerir campanhas" },
];

const mockRoles = [
  { id: 1, name: "SUPERADMIN", permissions: mockPermissions },
  { id: 2, name: "ADMIN", permissions: [mockPermissions[0], mockPermissions[1]] },
];

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe("useRoles", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("queries", () => {
    it("fetches roles and permissions", async () => {
      (rolesService.getAll as jest.Mock).mockResolvedValue(mockRoles);
      (rolesService.getPermissions as jest.Mock).mockResolvedValue(mockPermissions);

      const { result } = renderHook(() => useRoles(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(result.current.roles).toEqual(mockRoles);
      expect(result.current.permissions).toEqual(mockPermissions);
    });

    it("returns empty arrays on initial load", async () => {
      (rolesService.getAll as jest.Mock).mockResolvedValue([]);
      (rolesService.getPermissions as jest.Mock).mockResolvedValue([]);

      const { result } = renderHook(() => useRoles(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(result.current.roles).toEqual([]);
      expect(result.current.permissions).toEqual([]);
    });
  });

  describe("create mutation", () => {
    it("creates role and shows success", async () => {
      (rolesService.getAll as jest.Mock).mockResolvedValue(mockRoles);
      (rolesService.getPermissions as jest.Mock).mockResolvedValue(mockPermissions);
      (rolesService.create as jest.Mock).mockResolvedValue({ id: 3, name: "MARKETING", permissions: [mockPermissions[0]] });

      const { result } = renderHook(() => useRoles(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        await result.current.create({ name: "MARKETING", permission_ids: [1, 3] });
      });

      expect(rolesService.create).toHaveBeenCalledWith({
        name: "MARKETING",
        permission_ids: [1, 3],
      });
      expect(notify.success).toHaveBeenCalledWith("Role criada com sucesso!");
    });

    it("shows error toast on create failure", async () => {
      (rolesService.getAll as jest.Mock).mockResolvedValue(mockRoles);
      (rolesService.getPermissions as jest.Mock).mockResolvedValue(mockPermissions);
      (rolesService.create as jest.Mock).mockRejectedValue(new Error("Erro"));

      const { result } = renderHook(() => useRoles(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        try {
          await result.current.create({ name: "FAIL", permission_ids: [] });
        } catch {
          // expected
        }
      });

      expect(notify.error).toHaveBeenCalledWith("Erro ao criar role.");
    });
  });

  describe("update mutation", () => {
    it("updates role and shows success", async () => {
      (rolesService.getAll as jest.Mock).mockResolvedValue(mockRoles);
      (rolesService.getPermissions as jest.Mock).mockResolvedValue(mockPermissions);
      (rolesService.update as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useRoles(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        await result.current.update({ id: 2, payload: { permission_ids: [1] } });
      });

      expect(rolesService.update).toHaveBeenCalledWith(2, { permission_ids: [1] });
      expect(notify.success).toHaveBeenCalledWith("Role atualizada!");
    });
  });

  describe("delete mutation", () => {
    it("removes role and shows success", async () => {
      (rolesService.getAll as jest.Mock).mockResolvedValue(mockRoles);
      (rolesService.getPermissions as jest.Mock).mockResolvedValue(mockPermissions);
      (rolesService.delete as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useRoles(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.remove(3);
      });

      await waitFor(() => expect(result.current.isRemoving).toBe(false));

      expect(rolesService.delete).toHaveBeenCalledWith(3);
      expect(notify.success).toHaveBeenCalledWith("Role removida.");
    });
  });
});
