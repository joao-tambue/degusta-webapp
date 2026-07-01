import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { useCategories, CATEGORIES_KEY } from "@/hooks/useCategories";
import { categoriesService } from "@/services/categories.service";
import { notify } from "@/lib/notification";
import type { ReactNode } from "react";

jest.mock("@/services/categories.service", () => ({
  categoriesService: {
    getAll: jest.fn(),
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

const mockCategories = [
  { id: 1, name: "Pizza" },
  { id: 2, name: "Bebidas" },
  { id: 3, name: "Sobremesas" },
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

describe("useCategories", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("query", () => {
    it("returns categories list", async () => {
      (categoriesService.getAll as jest.Mock).mockResolvedValue(mockCategories);

      const { result } = renderHook(() => useCategories(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(result.current.categories).toEqual(mockCategories);
    });

    it("returns empty array when no categories", async () => {
      (categoriesService.getAll as jest.Mock).mockResolvedValue([]);

      const { result } = renderHook(() => useCategories(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isLoading).toBe(false));

      expect(result.current.categories).toEqual([]);
    });
  });

  describe("create mutation", () => {
    it("creates category and invalidates query", async () => {
      (categoriesService.getAll as jest.Mock).mockResolvedValue(mockCategories);
      (categoriesService.create as jest.Mock).mockResolvedValue({ id: 4, name: "Lanches" });

      const { result } = renderHook(() => useCategories(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        await result.current.create({ name: "Lanches" });
      });

      expect(categoriesService.create).toHaveBeenCalledWith({ name: "Lanches" });
      expect(notify.success).toHaveBeenCalledWith("Categoria criada com sucesso!");
    });

    it("shows error toast on create failure", async () => {
      (categoriesService.getAll as jest.Mock).mockResolvedValue(mockCategories);
      (categoriesService.create as jest.Mock).mockRejectedValue(new Error("Erro"));

      const { result } = renderHook(() => useCategories(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        try {
          await result.current.create({ name: "Fail" });
        } catch {
          // expected
        }
      });

      expect(notify.error).toHaveBeenCalledWith("Erro ao criar categoria.");
    });
  });

  describe("update mutation", () => {
    it("updates category and shows success", async () => {
      (categoriesService.getAll as jest.Mock).mockResolvedValue(mockCategories);
      (categoriesService.update as jest.Mock).mockResolvedValue({ id: 1, name: "Pizzas" });

      const { result } = renderHook(() => useCategories(), {
        wrapper: createWrapper(),
      });

      await act(async () => {
        await result.current.update({ id: 1, payload: { name: "Pizzas" } });
      });

      expect(categoriesService.update).toHaveBeenCalledWith(1, { name: "Pizzas" });
      expect(notify.success).toHaveBeenCalledWith("Categoria atualizada!");
    });
  });

  describe("delete mutation", () => {
    it("removes category and shows success", async () => {
      (categoriesService.getAll as jest.Mock).mockResolvedValue(mockCategories);
      (categoriesService.delete as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useCategories(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.remove(1);
      });

      await waitFor(() => expect(result.current.isRemoving).toBe(false));

      expect(categoriesService.delete).toHaveBeenCalledWith(1);
      expect(notify.success).toHaveBeenCalledWith("Categoria removida.");
    });
  });
});
